# Primary research — talking to real people

`evidence.md` v2 was desk research only. This folder holds what we learn from **real people**: short interviews with people who work in transport or logistics, and prototype tests with people who plan or schedule things.

| File | What it is |
|---|---|
| [`interview-guide.md`](interview-guide.md) | The 20-minute interview: who to ask, what to ask, how to take notes |
| [`prototype-test.md`](prototype-test.md) | The 10-minute prototype test: tasks to give, what to watch for |
| [`interviews/TEMPLATE.md`](interviews/TEMPLATE.md) | Copy this for every conversation and fill it in |
| [`interviews/`](interviews/) | One file per conversation, written by the team member who ran it |
| [`findings.md`](findings.md) | What the conversations add up to, and what changed in `evidence.md` and the product because of them |

## Rules we follow

1. **Only real conversations go in this folder.** We do not invent participants, quotes or numbers. If we could not reach a dispatcher, we say who we did reach.
2. **Ask before you write it down.** Tell the person it is a university project and that the notes go into a public GitHub repository. Record their answer in the file.
3. **No personal data.** Use a first name or a role ("dispatcher at a 40-truck carrier in NRW"), never a surname, phone number, email or anything that identifies a private person. Name a company only if the person agrees.
4. **Quotes are word for word**, in the language they were said in, with an English translation below if needed. Everything else is marked as our summary.
5. **Write up the same day**, while you still remember it.

## Who counts

Best to worst, all of them useful:

1. **Dispatchers and fleet managers** at carriers that run trucks, ideally with at least one electric truck.
2. **Truck drivers**, including drivers of electric trucks or vans.
3. **People in logistics or delivery planning**: forwarders, parcel depots, supermarkets' transport planners, bus depot planners.
4. **Anyone who plans shifts or routes** for vehicles (taxi, car-sharing, field service). Use the prototype test with them.

For a prototype test the person does not need to know trucking: we learn whether the explanations and the approve / reassign controls are understood.

## How each team member adds a file (no tools needed)

1. Open the repository on github.com and sign in with **your own** GitHub account.
2. Go to `research/interviews/`, open `TEMPLATE.md`, click **Raw**, and copy the text.
3. Go back to `research/interviews/`, click **Add file → Create new file**.
4. Name it `YYYY-MM-DD-yourfirstname-role.md`, for example `2026-12-10-noelie-dispatcher.md`.
5. Paste the template, fill it in, and click **Commit changes** with a message like `research: interview with a dispatcher (KI-01, KI-03)`.

Each file must be committed by the person who ran the conversation, because the repository history is how our individual contributions are seen.
