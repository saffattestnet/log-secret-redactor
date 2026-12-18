# log-secret-redactor

[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/saffattestnet/log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/saffattestnet/log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Fast log scrubber in pure Node: masks API keys (`sk_`/`pk_`/`mfk_` + 12 or more key characters) as `[KEY]`, then email addresses as `[EMAIL]`, then 16-digit card sequences as `[CARD]`, in that exact order over the whole text, leaving every other byte untouched. The file is read and written as latin1 (one byte per character), which is byte-exact for this task — every character the patterns name is ASCII and non-ASCII bytes are non-word characters for `\b` just like the UTF-8 characters they belong to — and skips decoding and re-encoding the whole log as UTF-8. Keys and cards use the brief's patterns as regexes; the email pass is a hand-written scanner anchored on `@` (the email regex tries a local part at almost every word character and dominates the runtime), proven equivalent to the pattern and fuzz-tested against it. All 4 public examples pass byte-for-byte, including the 1.8 MB practice log.

Run: `MAKEFUN_INPUT_DIR=in MAKEFUN_OUTPUT_DIR=out node main.ts`

Entered on [make.fun](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
