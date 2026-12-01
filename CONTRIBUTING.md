# Contributing

Two programs live here, and they build separately. Change the one you mean to change.

## Web app

From `webapp/`:

```sh
npm install
npm run dev     # local site with hot reload
npm test        # web app tests
npm run build   # typecheck and production build
```

More on what the browser app does: [webapp/README.md](webapp/README.md).

## C++ simulator

CI compiles this with Docker. From the repo root:

```sh
docker build -t biosim4 .
docker run --rm -ti -v `pwd`:/app --name biosim biosim4 make
```

How to run a simulation after that build is in [README.md](README.md).

## Issues and pull requests

Open a bug or a feature request with the templates. In a pull request, say what changed and how you checked it.
