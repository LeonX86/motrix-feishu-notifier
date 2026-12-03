# Changelog

## 0.6.0 - 2026-12-03

- Sends a Feishu/Lark group bot message when a download fails, including the
  error code/message, progress, time, and save location.
- Refactors shared task name/path formatting between completion and failure
  messages.

## 0.5.0 - 2026-11-22

- Initial public release.
- Sends a Feishu/Lark group bot message when a download completes.
- Includes task name, size, completion time, and final path.
- Configurable `larkKey` and UTC offset.
- Adds the plugin version to the message for hot-update verification.