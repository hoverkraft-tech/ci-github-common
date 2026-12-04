# TODO: pin the release of https://github.com/hoverkraft-tech/docker-base-images/pull/310.
FROM ghcr.io/hoverkraft-tech/docker-base-images/super-linter:pr-310-b5fda05@sha256:c78bd0f4672ce61fc393d4081d15dcf41002d9b4455e35723c1644c007da522b

HEALTHCHECK --interval=5m --timeout=10s --start-period=30s --retries=3 CMD ["/bin/sh","-c","test -d /github/home"]
ARG UID=1000
ARG GID=1000
USER ${UID}:${GID}
