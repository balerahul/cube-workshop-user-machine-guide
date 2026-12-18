# CUBE on your own computer

**[Open the site](https://balerahul.github.io/cube-workshop-user-machine-guide/)**

The site shows how to run CUBE on Windows, macOS and Linux with Docker:
set up Docker, get CUBE, run the example cases, see the results in ParaView,
and build your own programs with the CUBE library.
No CUBE source code, compiler or cluster account is needed.

**[Download CUBE (release cube-v0.14.0)](https://github.com/balerahul/cube-workshop-user-machine-guide/releases/tag/cube-v0.14.0)**

- `cube-v0.14.0-arm64.tar.gz`: the CUBE image for Apple Silicon Macs and ARM64 Linux.
- `cube-v0.14.0-amd64.tar.gz`: the CUBE image for Windows, Intel Macs and Intel/AMD Linux.
- `cube-example-cases-v0.14.0.zip`: five cases (input files and Fortran programs), parameter guides and launchers.
- `cube-example-programs-v0.14.0.zip`: the ICMP, ICFSI and RTE programs from the image (under testing and development).
- The matching `.sha256` files hold the download checksums.

Load an image with `docker load -i cube-v0.14.0-<arch>.tar.gz`. The image is then called `cube:v0.14.0`.
GridGene and a link to ParaView are on the site's [Downloads](https://balerahul.github.io/cube-workshop-user-machine-guide/downloads.html) page.

CUBE may be used for non-commercial research and teaching only; see [LICENSE-CUBE.txt](LICENSE-CUBE.txt).

The repository contains only the public website and documentation. CUBE's
implementation source is not included. GitHub's automatic “Source code”
release links contain the website files; use the named files above to get CUBE.

## For workshop attendees

The CUBE workshop at IIT Madras (28–29 November 2026) used an earlier package:
the [workshop release](https://github.com/balerahul/cube-workshop-user-machine-guide/releases/tag/workshop-2026-b6d6cf6a)
and its [original guide](https://balerahul.github.io/cube-workshop-user-machine-guide/workshop-guide.html).

## Validation status

The Apple Silicon (arm64) image was tested directly on a Mac. The Intel/AMD
(amd64) image was tested only in emulation on a Mac. Native Windows, Intel Mac
and Linux-host checks remain pending. The Linux launcher needs a local standard
Docker Engine, without rootless mode or user-namespace remapping.

## Edit the site on GitHub

Each page is one HTML file: `index.html` (start page), `setup.html`,
`get-cube.html`, `run.html`, `results.html`, `build.html`, `docs.html`,
`downloads.html`, `help.html` and `contact.html`. Every page has the same
header and menu; a change to the menu must be made in all ten files, and then
the parameter pages must be built again (see below).

`param-icns.html`, `param-cns.html` and the PDFs in `docs/` are made by
`param-guides/web/build_web.py` from the LaTeX guides in `param-guides/public/`, with the
header and menu of `help.html`. Do not edit them by hand: change the guide,
rebuild its PDF, then run the build command again.

1. Open the page's file in this repository.
2. Click the pencil icon to edit. Change the visible text while preserving
   the surrounding HTML tags.
3. Click **Commit changes**, enter a short description, and commit to `main`.
4. Open the **Actions** tab and wait for the Pages deployment to succeed.
5. Reload the public site. Changes can take several minutes to appear.

`styles.css` controls appearance. `guide.js` controls the computer selection
and the commands shown for it. `workshop-guide.html`, `workshop-guide.js` and
`config.js` are the frozen workshop guide. Images and illustrations are in `assets/`.

## GitHub Pages settings

This site is plain HTML, CSS and JavaScript; no compilation is required.
In **Settings → Pages**, use **Deploy from a branch**, branch **main**, and
folder **/(root)**. The `.nojekyll` file keeps the static files unchanged.
The website's entry file is `index.html` in the repository root.

## Publish a replacement tutorial package

1. Build and verify the replacement packages locally.
2. Open **Releases → Draft a new release**. Choose a new version tag and
   target `main`; enter a title and notes describing the changes.
3. Attach both architecture ZIPs and their matching `.sha256` files. Keep
   large binaries out of the repository's normal file list.
4. Publish the release after all attachments have finished uploading.
5. Update `downloadBase` and, if needed, `bundles` in `config.js` to match
   the new release and asset names. Retain the trailing `/` on the base URL.
6. Wait for Pages to deploy, then test both public download buttons.

Keep private solver source, build directories and simulation outputs outside
this website repository. Publication of binary packages does not require
publishing CUBE's implementation source.
