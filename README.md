# Victor Neoh portfolio

Use Node.js 24. Run npm ci and npm run build, then serve dist/public over HTTP. Firebase Hosting runs the build before deployment. Only dist/public is deployed. Earlier dist/site builds may contain obsolete model files and should never be served.

## Ask Victor AI

The assistant uses a local TF-IDF nearest-example classifier in asset/js/ask.js. In asset/js/victor.js update each topic’s example question, alternative phrases, published answer and trusted link together. All topics are public. Never add private data or credentials. Ambiguous questions can return the wrong topic. In the static build there is no generative model, external API, analytics or persistent chat history.

Chat is limited to 300 characters per question and ten exchanges. Clear chat or close the dialog to remove the conversation. The hosting policy blocks fetch, form submissions, workers and framing. Keep scripts and styles in local files. Ordinary page loads and following links still generate traffic. Hosting quotas and plan charges apply.

## Smoke test

Serve the built site with the firebase.json headers. In browser developer tools, confirm sending a question generates no requests. Try the suggested questions, location and unrelated topics. Check that markup displays literally, source links work, Escape clears the chat and the saved theme and gallery controls work on mobile.

## Local preview

Run npm run preview and visit http://127.0.0.1:4173. Default mode stays offline for matching. The static Firebase deployment does not include the Node preview server or enable OpenAI.

For optional paid topic selection, put OPENAI_API_KEY and VICTOR_OPENAI=1 in the ignored .env.local file at the project root, one assignment per line. Restart the preview and tick the OpenAI option inside the dialog. Do not put secrets in asset/, dist/ or chat. The server sends the current question and topic prompts to the Responses API with store disabled. Only a validated topic number is accepted. No chat history is sent. The preview allows 10 attempts per process, five seconds apart, including failed attempts. Restarting resets this limit. Keep this server local. Never expose it via a tunnel or use it as a production billing control.

## Live deployments

Push to master to publish https://portfolio-a710a.web.app. Review changes on another branch before merging if you want to avoid publishing a draft. The Firebase Hosting predeploy hook builds dist/public and keeps Ask Victor in on-device mode.

The firebase-live.yml workflow authenticates through GitHub OIDC and Google Workload Identity Federation. The provider checks the repository and owner IDs, master ref, push event and workflow path. Update the provider before renaming the repository, branch or workflow. No service account key is required. Only trusted contributors should have write access to master.
