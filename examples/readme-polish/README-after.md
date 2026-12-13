# tidy-env

Keep `.env` files in sync across your team: encrypt `.env` into `.env.tidy` and share it through git.

Sending `.env` files over chat is risky, and copies drift out of date. With tidy-env you commit an encrypted `.env.tidy` next to your code. Teammates with the team key run one command to get the current `.env` and see which variables changed.

```text
$ npx tidy-env pull
✓ Decrypted .env.tidy with your team key
✓ 1 variables added, 1 changed: API_KEY
✓ .env is up to date
```

## Quick start

You need Node.js 18 or later.

**1. Encrypt your `.env`** (one person, once per project):

```bash
npm install -D tidy-env
npx tidy-env init
```

```text
✓ Encrypted .env into .env.tidy
✓ Team key saved to .tidy-env-key (git-ignored). Share it with teammates once, outside git:
  PRkFk6JJA93MYHRRiuS1YSAg-wGgQpQ6TcgPuTpZFqE
```

`init` also adds `.env` and `.tidy-env-key` to `.gitignore`. Store the key in your password manager and commit `.env.tidy`:

```bash
git add .env.tidy .gitignore
git commit -m "Share encrypted .env"
```

**2. Get the `.env` on a teammate's machine.** Save the key once, then pull:

```bash
echo "<team key>" > .tidy-env-key
npx tidy-env pull
```

Prefer not to keep the key in a file? Set `TIDY_ENV_KEY` instead (for example in CI).

## Usage

| Command           | What it does                                                            |
| ----------------- | ----------------------------------------------------------------------- |
| `tidy-env init`   | Encrypt `.env` into `.env.tidy`, create a team key, update `.gitignore` |
| `tidy-env push`   | Re-encrypt `.env` into `.env.tidy` after you change a variable          |
| `tidy-env pull`   | Decrypt `.env.tidy` into `.env` and show what changed                   |
| `tidy-env rotate` | Create a new team key and re-encrypt `.env.tidy` with it                |

Also: `--help` / `-h` and `--version` / `-v`.

### Change a variable

Edit `.env`, then:

```bash
npx tidy-env push
git commit -am "Update env"
```

Teammates run `npx tidy-env pull` after they pull from git.

### Rotate the key

When someone leaves the team or the key leaks:

```bash
npx tidy-env rotate
```

This prints a new key and re-encrypts `.env.tidy`. Share the new key, commit `.env.tidy`, and also rotate the secrets themselves: anyone with the old key and an old copy of `.env.tidy` can still read the old values.

## Configuration

| Setting         | Default | What it does                                               |
| --------------- | ------- | ---------------------------------------------------------- |
| `TIDY_ENV_KEY`  | (none)  | Team key. Takes precedence over `.tidy-env-key`.           |
| `.tidy-env-key` | (file)  | File holding the team key, created by `init` and `rotate`. |
| `TIDY_ENV_FILE` | `.env`  | The plain-text env file to encrypt and write.              |

The encrypted file is always `.env.tidy` in the current directory.

## How it works

- `.env.tidy` is your `.env` encrypted with AES-256-GCM (Node's built-in `crypto`, no other dependencies), using a random 32-byte team key. A fresh IV is used on every `push`.
- GCM is authenticated: a wrong key or a modified `.env.tidy` makes `pull` fail instead of writing garbage.
- The key never goes into git. `init` writes it to `.tidy-env-key` with owner-only permissions (`0600`) and git-ignores it.

## FAQ

**`pull` removed my local-only variable or comments.**
`pull` replaces `.env` with the shared version. Variables that exist only in your local `.env` are removed (the summary reports them), and comments are not kept. Add shared variables with `push` so everyone gets them.

**`✗ No team key`**
Set `TIDY_ENV_KEY` or create `.tidy-env-key` with the key a teammate gave you.

**`Could not decrypt .env.tidy: wrong team key, or the file was modified.`**
Your key is out of date (someone ran `rotate`) or `.env.tidy` was changed by hand or by a merge. Ask for the current key, or check out the last committed `.env.tidy`.

**`✗ .env.tidy already exists`**
The project is already set up. Use `push` to update it, or `pull` to get it.

## Contributing

```bash
git clone <this repo>
cd tidy-env
npm test
```

No dependencies to install; tests use Node's built-in test runner. The CLI is in `bin/tidy-env.js`, encryption in `src/crypto.js` and `.env` parsing in `src/env.js`.

## License

MIT License. See [LICENSE](LICENSE).
