# Git Convention

## Git Flow Strategy
- We follow the standard Git Flow strategy.
- FE, BE, and AI will share a single `develop` branch instead of separating them.

## Branch Naming Rules
- Format: `feat/{part}-{issue number}-{description}`
- Issue Number: Jira issue number (e.g., 125)
- Parts (lowercase): `be`, `fe`, `ai`

### Examples
- `feat/be-15-voice-chat`
- `fix/ai-22-emotion-score`
- `chore/fe-5-3d-char`

## Commit Message Rules
- Start the commit type with a lowercase English letter.
- Do not end with a period (`.`).
- Write the description in Korean as much as possible.

| Commit Type | Meaning |
| --- | --- |
| `feat` | Add new feature |
| `fix` | Fix bug |
| `docs` | Modify documentation |
| `style` | Code formatting, missing semicolons, no code changes |
| `refactor` | Code refactoring |
| `test` | Add test code or refactoring test code |
| `chore` | Modify package manager, other miscellaneous changes (e.g., .gitignore) |
| `design` | CSS or UI design changes |
| `comment` | Add or modify necessary comments |
| `rename` | Rename or move files/folders |
| `remove` | Delete files |
| `!BREAKING CHANGE` | Major API changes |
| `!HOTFIX` | Critical bug fixes requiring immediate attention |

### Examples
- `feat(be): #15 음성 채팅 연동`
- `fix(be): #20 포인트 계산 로직 수정`
- `feat(ai): #42 음성 인식 엔진 교체`

## References
- [Merge Flow](https://www.notion.so/merge-2eaf08c9f5288004a435d35ef92093b9?pvs=21)
