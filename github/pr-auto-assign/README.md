# Auto-assign people to a PR based on criteria

**Can a GitHub PR template assign or tag specific people conditionally?**
Not by itself. A template is static Markdown: an `@name` in it tags that person on
*every* PR. To make it conditional, pair the template with one of these:

| You want to... | Use |
| --- | --- |
| Request reviewers based only on which files changed | [`CODEOWNERS`](#simplest-option-codeowners) (built in, no code) |
| Also use template checkboxes or labels, assign people, or tag them in a comment | The template + workflow in this folder |

## Template + workflow

The author ticks a box in the PR description, and the workflow adds the right people.
Rules can also match on changed files or labels, in case nobody ticks the box.

1. Copy the two files into your repo:

   | File | Copy to |
   | --- | --- |
   | `pull_request_template.md` | `.github/pull_request_template.md` |
   | `pr-auto-assign.yml` | `.github/workflows/pr-auto-assign.yml` |

2. Edit `RULES` at the top of the workflow's script. Replace each
   `{your-...}` placeholder, including the braces, with a GitHub username.
3. Merge both to your default branch. They take effect on PRs from then on.

To add a checkbox, end its line in the template with `<!-- route:NAME -->` (invisible
on the rendered PR) and add a rule with `checkbox: 'NAME'`. You can reword the visible
text freely.

### Good to know

- Reviewers and assignees need access to the repo.
- Drafts are skipped until they are marked ready for review.
- It only adds people. Unticking a box doesn't remove anyone, and a reviewer you
  remove by hand is requested again on the next push or edit if the rule still matches.
- Teams can't be used in `reviewers`, because the default `GITHUB_TOKEN` can't request
  them. Use `CODEOWNERS` for teams.
- The workflow uses `pull_request_target` so that it works on PRs from forks. Never add
  a step that checks out or runs the PR's code to it.

## Simplest option: CODEOWNERS

Save as `.github/CODEOWNERS`. GitHub requests a review from the owners of any changed
file. If several patterns match a file, the last one wins. Replace the `{...}` parts.

```
/migrations/  @{your-db-reviewer}
/src/auth/    @{your-org}/{security-team}
*.css         @{your-designer}
```
