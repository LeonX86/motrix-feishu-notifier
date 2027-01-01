# Changelog

## 0.8.1 - 2027-01-01

- Removes the schema default for `minSizeMB` so the numeric setting starts
  empty and can be cleared before typing a new value. Leaving it empty or
  setting `0` both mean no limit.

## 0.8.0 - 2027-01-01

- Adds the `minSizeMB` setting to skip completion notifications for files
  smaller than the chosen size in MB. `0` (default) keeps notifying for every
  completed download, and tasks with unknown size are still notified.
- Failure notifications are not affected by the size threshold.
- Adds tests for threshold normalization and completion filtering.

## 0.7.0 - 2026-12-04

- Failure notifications send only a safe error code and a fixed description;
  raw engine messages, URLs, and credentials are never forwarded.
- An empty `larkKey` skips the notification without throwing, so Motrix does not
  retry the hook and later send old task names/paths to a newly configured bot.
- Transient delivery failures still throw and retry.
- Failure messages show `0 B` and `0.0%` when a task fails before any bytes
  arrive.
- Added message-formatting tests for credential redaction and zero-progress
  output.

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