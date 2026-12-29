# Faucet server image: zcash-devtool (wallet) + node (API). Built by .github/workflows/server-image.yml.
FROM rust:1-bookworm AS devtool
RUN apt-get update && apt-get install -y --no-install-recommends protobuf-compiler && rm -rf /var/lib/apt/lists/*
# Must know testnet's current network upgrade, or every send is rejected with "incorrect consensus branch id".
# This revision supports NU8 (testnet height 4,726,000). Bump it before the next upgrade activates.
ARG DEVTOOL_REV=952200c305d68a05402a2ae5b5c628ee76e63194
RUN git clone https://github.com/zcash/zcash-devtool /src && git -C /src checkout $DEVTOOL_REV
WORKDIR /src
RUN cargo build --release --features regtest_support --bin zcash-devtool

FROM node:24-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=devtool /src/target/release/zcash-devtool /usr/local/bin/zcash-devtool
COPY server.js /app/server.js
ENV DATA_DIR=/data NODE_ENV=production
VOLUME /data
EXPOSE 8080
CMD ["node", "/app/server.js"]
