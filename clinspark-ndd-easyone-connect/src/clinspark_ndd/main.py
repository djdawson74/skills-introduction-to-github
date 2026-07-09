"""CLI entry point for the ClinSpark NDD EasyOne Connect bridge."""

from __future__ import annotations

import argparse
import logging
import os
import signal
import sys
import time

from clinspark_ndd.agent_bridge import AgentBridge


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="NDD EasyOne Connect bridge for ClinSpark Agent (multi-site)"
    )
    parser.add_argument(
        "--port",
        type=int,
        default=int(os.environ.get("CLINSPARK_AGENT_PORT", "8070")),
        help="Local bridge port (default: 8070)",
    )
    parser.add_argument(
        "--config",
        default=os.environ.get("NDD_SITES_CONFIG_FILE"),
        help="Path to sites.yaml",
    )
    parser.add_argument(
        "--log-level",
        default=os.environ.get("NDD_LOG_LEVEL", "INFO"),
        choices=["DEBUG", "INFO", "WARNING", "ERROR"],
    )
    args = parser.parse_args(argv)

    logging.basicConfig(
        level=getattr(logging, args.log_level),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    bridge = AgentBridge(port=args.port, config_path=args.config)
    bridge.start()

    def _shutdown(signum: int, frame: object) -> None:
        logging.getLogger(__name__).info("Shutting down on signal %s", signum)
        bridge.stop()
        sys.exit(0)

    signal.signal(signal.SIGINT, _shutdown)
    signal.signal(signal.SIGTERM, _shutdown)

    logging.getLogger(__name__).info(
        "NDD EasyOne Connect bridge running. Health check: http://127.0.0.1:%s/ssl",
        args.port,
    )
    while True:
        time.sleep(1)


if __name__ == "__main__":
    raise SystemExit(main())
