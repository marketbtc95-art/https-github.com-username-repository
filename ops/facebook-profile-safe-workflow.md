# Facebook Personal Profile — Safe Management Workflow

## Important platform boundary
This repository cannot create a supported Meta API permission to publish to, read private messages from, or manage a personal Facebook profile. Meta's supported publishing integrations generally target Facebook Pages, not personal profiles. Do not attempt to bypass this with browser bots, scraped cookies, session tokens, or unofficial endpoints.

## Supported workflow
- Prepare profile-ready post copy, captions, images, and scheduling suggestions in advance.
- Keep drafts private until the account owner approves the exact content.
- The account owner signs in to Facebook directly and publishes/shares the approved content manually.
- The account owner reviews and replies to personal-profile comments and Messenger messages inside Facebook.
- Use the connected Facebook Page integration for Page publishing and supported Page analytics.
- Track intended profile posts and their public URLs in a private operational log; never store passwords, OTPs, access tokens, cookies, private messages, or personal contact data in this repository.

## Automation boundaries
GitHub Actions may validate draft files, check links, and send reminders if a repository owner configures a supported notification channel. It must not automate Facebook login, scrape the profile, simulate human clicks, or publish through undocumented endpoints.

## Approval checklist
1. Confirm the target is the personal profile, not the Page.
2. Review the exact text and media.
3. Obtain explicit approval before public posting.
4. Have the account owner publish through Facebook's own interface.
5. Record the public post URL and verify it is visible.
6. Handle comments and Messenger messages manually in Facebook unless Meta provides an officially supported permission for the specific action.

## Connection status
This workflow is documentation only. It does not connect the personal profile or grant access to posts, comments, followers, or Messenger.
