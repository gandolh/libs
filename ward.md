# Ward's compiled copy

`ward/` is Ward's compiled library, ward-auth 1.2.0, as Ward's own vendor script writes it: the server bundle, the
React hooks bundle, their types, Ward's `LICENSE` and Ward's `README.md`. This file sits beside the folder, not in it,
because Ward's script refuses a folder that holds any other file.

- **Version:** 1.2.0
- **Source:** the `ward-auth` repository (the wzd_auth checkout), folder `shared-library/`. Ward's code is edited
  there and only there; never edit `ward/`.
- **Upgrade notes:** `shared-library/CHANGELOG.md` in the same repository.

## Refreshing `ward/`

From the root of the wzd_auth checkout, with its dependencies installed:

```sh
npm run vendor -w @ward/shared-library -- <the libraries checkout>/ward
```

It rebuilds wzd_auth's git-ignored `shared-library/dist/` and writes the six files over the old ones; nothing that
wzd_auth tracks changes. Then commit `ward/` here, and update the version in this file and in the README's table.

## Vendoring Ward into an app

From this repository:

```sh
npm run vendor -- ward <consumer>/<folder>
```

For example `npm run vendor -- ward wicket/server` copies the six files, as they are, into wicket's
`server/vendor/ward/`. An app can still vendor from wzd_auth directly, as before, with Ward's command above and the
app's folder as the target.
