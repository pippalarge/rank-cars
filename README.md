# Rank the cars

A voting page for 25 cars, with a live group leaderboard and a suggestion box.

- `/` is the voting page to share.
- `/manage` is for the organiser. It needs the passcode.

## Set up on Vercel

1. In Vercel, choose **Add New > Project** and import this repository. Leave the framework preset as **Other**.
2. Under **Environment Variables**, add `ADMIN_KEY` with a passcode of at least 8 characters. Choose a new one, because you will share it with the organiser.
3. Press **Deploy**.
4. In the project's **Storage** tab, create an **Upstash for Redis** database on the free plan and connect it to this project.
5. In **Deployments**, open the menu on the latest one and choose **Redeploy**, so that it picks up the database.

Voting works once step 5 has finished. Before that, the page says that the database isn't connected.

## How the scoring works

- Everyone picks at least a top 5, and can rank as many more as they like.
- Cars are sorted by average position, so lower is better.
- Cars someone left out share the average of that person's remaining places.

## If someone has trouble

Ask them to open the page with `?debug=1` on the end of the address and try again. A log appears at the top, with a **Copy log** button. It doesn't include their name or ranking.

## Good to know

- People only see the leaderboard after they submit. The organiser can always see it in `/manage`.
- One vote is kept per browser. Someone can still vote twice from two devices, so delete extras in `/manage`.
- To start again, delete the votes in `/manage`.
- The original 25 cars are in `public/cars.js`, with their photos in `public/sq`. `m2.jpg` is the main photo of the BMW M2, and `m2-2.jpg` and `m2-3.jpg` appear under **More images**.
- Photo credits are at the bottom of the voting page. Keep them there, because the licences ask for it.
