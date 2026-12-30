---
title: "Schrödinger's Bug: When the Answer Isn't Decided Yet"
date: 2027-01-01
tags:
  - Architecture
  - Debugging
section: physics-of-software
order: 5
description: Some bugs aren't hiding from you. They just haven't happened yet. Physics has a name for the difference, and it changes how you debug.
image: ../../assets/images/posts/schroedingers-bug.png
video: PK6k6O-NbRc
---

"Did you try re-running it?"

It's the first thing anyone suggests when a test fails in CI and passes on your laptop. And, sure, it usually works. You hit the button, the pipeline goes green, and everyone gets on with their day.

... Until it fails again on Thursday. Same commit, same inputs, same everything, as far as anyone can tell. You re-run it. Green. You spend an afternoon trying to make it fail on purpose, and you can't. By Friday it has a ticket titled "flaky test, investigate," and by next month that ticket is load-bearing furniture in the backlog.

Engineers have a nickname for this kind of bug: *Schrödinger's bug*. It's broken and not broken, depending on when you look, or who's looking.

The name is a joke, but it's a better joke than most people realize. The physics behind it draws a line between two very different kinds of "I don't know," and most debugging advice treats them as the same thing. But they're not the same thing, and mixing them up is exactly why that ticket never closes.

## Schrödinger Built the Cat to Be Ridiculous

Let's start with the cat, because almost everyone has heard of it and almost nobody has heard the real version.

In 1935, Erwin Schrödinger [described a thought experiment](https://en.wikipedia.org/wiki/Schr%C3%B6dinger%27s_cat): a cat sealed in a steel chamber with a tiny amount of radioactive material. Over the next hour, there's a fifty-fifty chance one of the atoms decays. If it does, a Geiger counter clicks, a hammer drops, a flask of poison breaks, and the cat dies. If it doesn't, the cat is fine.

So here are two details from the original paper that I love. First, Schrödinger specified that the device "must be secured against direct interference by the cat," which is the most physicist sentence ever written about a cat.

Second, he didn't propose this to explain how the universe works. He proposed it **as an absurdity**. In his words: *"Man kann auch ganz burleske Fälle konstruieren"*, "one can even set up quite ridiculous cases."

Quantum mechanics was making a strange claim about tiny particles, and Schrödinger wanted to drag it up to a scale where everyone could see how weird it was. If the atom's fate is genuinely unsettled, and the cat's fate depends entirely on the atom, then... what's the cat? He described the result as the living and the dead cat "(pardon the expression) mixed or smeared out in equal parts."

He was poking fun. It became the most famous image in quantum physics anyway.

## Not Known Yet vs. Not Decided Yet

The pop-culture version says the cat is "alive and dead at the same time." That's not quite right, and the more accurate version is far more interesting.

Start with something more ordinary: two dice, mid-throw.

Before they land, you know a lot. Seven is the most likely total result. Two and twelve are the long shots. You could draw the whole probability curve on a napkin. What you can't do is say what the result *is*, because there isn't one yet. The dice aren't hiding a seven from you. They're still bouncing.

Now compare that to a die that rolled under the couch. The result exists. It's sitting there, a four, waiting for you and a flashlight. When you find it, you know what it settled on, but it **was** settled on that number regardless of you looking.

Two versions of "I don't know." Completely different situations.

- **Under the couch:** the answer exists, and you haven't looked. Philosophers call this *epistemic* uncertainty: a gap in your knowledge.
- **Still rolling:** there's no answer to look for, because it hasn't been settled. That's *indeterminacy*.

Quantum mechanics says the atom in Schrödinger's box is the second kind, in a stronger way than the dice. Before anything settles it, the atom isn't secretly decayed-or-not. It's described by a weighted set of possibilities, some chance this way, some chance that way, and that weighted set is the whole story. Physicists call it a *superposition*. Not "both are true." More like "neither is true ***yet***."

## The Box Doesn't Need an Audience

So what turns "neither yet" into one actual outcome?

For the dice, it's the table. Friction, bounces, collisions with each other. All of those make the dice eventually stop rolling, and settle on a result. But throw dice down an infinitely long frictionless slide and they'd never settle on anything. It's the ***interaction*** that forces one result out of the spread of possibilities.

In quantum physics, the equivalent moment is usually called *collapse*: the weighted possibilities turning into one specific fact. And here's the misreading I most want to clear up: it does not require a person. Not a scientist, not a mind, not consciousness. The Geiger counter inside the box is already interacting with the atom. So is the air, and the steel, and the cat. Physicists study how a quantum system gets entangled with its surroundings and stops behaving quantum-ly under the name [decoherence](https://plato.stanford.edu/entries/qm-decoherence/), and it happens whether or not anyone is in the room.

(If "observing is interacting" sounds familiar, it's the same idea at the heart of [the observability paradox](https://blog.moriel.tech/posts/observability-paradox): there's no way to look at anything without touching it.)

And no, opening the box doesn't necessarily split the universe in two. That's the [many-worlds interpretation](https://plato.stanford.edu/entries/qm-manyworlds/), a legitimate idea in its own right, but not what this thought experiment is about. People mash them together because multiverses are fun.

## Physicists Actually Checked Whether the Answer Was Hiding

Here's the part that I think is actually fascinating.

The obvious objection to all this is: *how do you know?* Maybe the atom did have a hidden answer all along, and quantum mechanics just can't see it. Maybe it's all about the couch, not the rolling. Einstein [thought something like that](https://en.wikipedia.org/wiki/EPR_paradox). It was, in fact, the paper that prompted Schrödinger's cat in the first place.

For decades, there seemed to be no way to settle it. You can't open a box to check whether the answer was there before you opened it.

Then, in 1964, John Bell found a way. He showed that if particles carried pre-set hidden answers (of the kind Einstein had in mind), certain experiments would produce statistics that stay within a specific limit. Quantum mechanics predicted those statistics would [break the limit](https://plato.stanford.edu/entries/bell-theorem/).

So physicists ran the experiments. And kept running them, closing every loophole they could think of, until [a 2015 experiment in Delft](https://www.nature.com/articles/nature15759) closed the big ones at once. The limit breaks. The kind of hidden answer Einstein hoped for isn't there. The [2022 Nobel Prize in Physics](https://www.nobelprize.org/prizes/physics/2022/summary/) went to three of the people who did this work.

Think about that for a second. "Was the answer already there before anyone looked?" turned out to be a question you can *test*. And the answer was no.

(For the physics folks: Bell tests rule out *local* hidden variables, and what's "really" going on underneath is still argued over by people much smarter than me. For today, the practical takeaway holds: some outcomes are not hidden. They are made.)

## Your Bug Is Not Quantum. It's Still Rolling.

Okay. Back to that flaky test that fails on Thursdays.

Let's be honest about the physics first: your CI runner is not a quantum system. Software lives in the classical world, closer to the dice than to the atom. In principle, if you knew every thread's timing down to the nanosecond, every network packet's arrival, every garbage collection pause, the outcome would be fixed.

But you usually don't know those things, and more importantly, *they haven't happened yet* when you ask the question. The thread scheduler hasn't made its choice. The packet is still in flight. Which request reaches the database first isn't a fact sitting in a log somewhere. It gets decided when the requests actually arrive.

That's the dice, still bouncing. And the more interacting variables are involved, the wider the spread of possible outcomes gets.

So both kinds of "I don't know" show up in software too.

**The couch kind.** "Did last night's deploy succeed?" It already did, or it already didn't. The answer is in the logs, the metrics, the deploy history. Not knowing is a choice, and the fix is to go look.

**The still-rolling kind.** "Will this test pass?" when the test depends on two async operations finishing in a particular order. There's nothing to look up. The answer gets made fresh every run.

And this isn't a niche problem. When researchers [analyzed flaky tests](https://dl.acm.org/doi/10.1145/2635868.2635920) across major open-source projects, the most common root causes were async operations that the test didn't properly wait for, concurrency, and tests that depended on the order other tests ran in. Timing. Ordering. Races. Google [has reported](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html) that almost 16% of its tests showed some level of flakiness. These aren't hidden answers. They're dice.

Here's the one-question test for telling them apart:

> **Is there a source of truth I can check right now?**
>
> If yes, it's the couch. Go look, and stop guessing.
>
> If the answer depends on timing or ordering that hasn't happened yet, it's still rolling. Looking harder won't help. Designing for it will.

https://www.youtube.com/watch?v=PK6k6O-NbRc

*If you'd rather watch than read, here's the same idea told differently, with a box, a pair of dice, and a commenter who is very sure about the multiverse.*

## The Slowest Race Condition on the Internet

Most race conditions are frustrating precisely because they're fast. Two threads collide in a window of microseconds, and by the time you've attached a debugger, the dice have already landed.

But there's one I've always liked because it runs in slow motion, where you can actually watch it. It comes from Wikipedia.

Anyone can edit almost any article, and nobody reserves a page before editing it. So picture two editors who open the same article at 10:00. One starts fixing a typo in the second paragraph. The other starts adding a new section with citations, which takes a while. The first one hits Publish at 10:02. The second one hits Publish at 10:25.

At 10:15, what's the "real" next version of that article?

There isn't one. Not a hidden one, not a pending one. Two people are holding two different futures for the page, and which one becomes history depends on what happens when they each press the button. That's a race condition, stretched from microseconds to minutes.

Now imagine the naive way to save an edit:

```js
// Whoever saves last wins.
async function savePage(pageId, newText) {
  await db.query(
    'UPDATE page SET text = ? WHERE id = ?',
    [newText, pageId]
  );
}
```

The second editor saves at 10:25, sending the full text of the page *as it looked at 10:00*, plus their new section. The typo fix from 10:02 silently disappears. No error. No warning. Just a fix that someone swears they made, and that is not on the page.

That is a textbook Schrödinger's bug. You'd get a report that says "my edit vanished," and you couldn't reproduce it, because reproducing it takes two humans editing the same page with overlapping timing. The bug only exists in the overlap.

You can't fix this by "looking harder," and you also can't fix it by preventing the race. Locking the page while someone edits it doesn't work at Wikipedia's scale: people open the editor and wander off to lunch, close the tab, lose Wi-Fi. A lock held by an abandoned browser tab is a page nobody can edit.

So MediaWiki, the software that runs Wikipedia, doesn't try to stop the race. It [decides how the race is allowed to end](https://en.wikipedia.org/wiki/Help:Edit_conflict). Here's what that looks like, simplified from MediaWiki's actual save path (the real code is PHP, and also handles things like section edits, new talk-page threads, and "conflicts" with your own previous save):

```js
// Simplified from MediaWiki's PageEdit.php
// and PageUpdater.php.
// baseRevId: the revision the editor started from,
// sent back with the save.
async function savePage(page, myText, baseRevId) {
  let parentRevId = page.latestRevId;

  // 1. Did someone land first?
  //    Then merge instead of overwriting.
  if (baseRevId !== parentRevId) {
    const base = await getText(baseRevId);
    const current = await getText(parentRevId);
    // diff3 under the hood:
    myText = threeWayMerge(base, myText, current);
    if (myText === null) {
      // overlapping changes: a human decides
      return showEditConflict();
    }
  }

  // 2. Land, but only if nobody slipped in since step 1.
  await db.transaction(async (tx) => {
    const latestNow = await tx.queryValue(
       // locks the row:
      'SELECT page_latest FROM page WHERE page_id = ? FOR UPDATE',
      [page.id]
    );
    if (latestNow !== parentRevId) {
      // a "late" conflict, shown as an edit conflict too:
      throw new EditConflict();
    }
    const newRevId = await tx.insertRevision(
      page.id,
      myText,
      parentRevId
    );
    await tx.query(
      'UPDATE page SET page_latest = ? WHERE page_id = ?',
      [newRevId, page.id]
    );
  });
}
```

Look at the shape of this, through the physics lens.

**It records where the dice were thrown from.** When you open the editor, MediaWiki [tucks the revision you started from into the edit form](https://github.com/wikimedia/mediawiki/blob/f32c78ded45b6ee1d2c0ccdc8e00326c0a7448f9/includes/EditPage/EditPage.php#L2685-L2686), and it comes back with your save. That's the one fact that *is* knowable in advance, so it gets written down.

**It has a plan for every outcome.** If nobody else saved, your edit goes in. If someone did, MediaWiki [tries a three-way merge](https://github.com/wikimedia/mediawiki/blob/f32c78ded45b6ee1d2c0ccdc8e00326c0a7448f9/includes/PageEdit/PageEdit.php#L700-L750): your version, the current version, and the one you both started from, run through the classic `diff3` tool. Since the typo fix and the new section touch different parts of the page, it usually succeeds without either editor noticing. (The comment on that code path reads, in full: [*"Successful merge! Maybe we should tell the user the good news?"*](https://github.com/wikimedia/mediawiki/blob/f32c78ded45b6ee1d2c0ccdc8e00326c0a7448f9/includes/PageEdit/PageEdit.php#L249-L257)) Only if both editors changed overlapping lines does it show an edit conflict screen and hand the decision to a human. (Wikimedia later built a [friendlier two-column version](https://www.mediawiki.org/wiki/Extension:TwoColConflict) of that screen, because "here's the whole page twice, good luck" turned out to be rough on people.)

**It checks one last time, at the moment of landing.** Here's the sneaky part. Between that first check and the actual save, there's still a tiny window where a third editor could land. A plain check-then-write would just be a smaller race of its own. So the final check [happens inside a database transaction, with the page's row locked](https://github.com/wikimedia/mediawiki/blob/f32c78ded45b6ee1d2c0ccdc8e00326c0a7448f9/includes/Storage/PageUpdater.php#L1316-L1330): read the latest revision, compare, write, release. If someone slipped in, the save comes back as an edit conflict instead of overwriting them.

Yes, that's a lock, right after I said locking doesn't work. But look at how long it's held: one database transaction, at the instant of landing. Never while someone's at lunch. A lock on the editing session is held by a human. This one is held by a single write, and it's gone before anyone could notice it existed.

None of this makes editing deterministic. Two people still race. Who saves first is still decided by who clicks first. What changed is that **every possible ending is a safe one.** The pattern has a name, [optimistic concurrency control](https://en.wikipedia.org/wiki/Optimistic_concurrency_control), and once you see it, you'll find it all over the place: version columns, ETags with `If-Match`, compare-and-swap.

![Two editors open the same Wikipedia article at 10:00 and race toward Publish. On the left, the second save silently overwrites the first. On the right, the second save notices the page changed, merges the two edits, and both survive](../../assets/images/posts/schroedingers-bug-edit-conflict.png)
*Left: last write wins, and one edit quietly disappears. Right: same race, but every way it can end is a safe one.*

## Stop Hunting for the Repro

So when a result changes between runs, here's what to actually do.

**First, ask the couch question.** Is there a source of truth you can check right now? A deploy log, a database row, a metrics dashboard? If so, the uncertainty is yours, not the system's. Go look. A surprising number of "flaky" problems are couch problems wearing a costume: a test that depends on the current date, a timezone that differs between your laptop and CI, a dependency version that drifted. Those aren't rolling dice. They're the same four, every time, under different couches.

**If it's genuinely still rolling, stop hunting for the one magic sequence of steps.** That hunt is a search for a fixed answer that doesn't exist.

**Treat the variance as data.** Run it two hundred times instead of twice. A test that fails 1 time in 200 under normal conditions and 1 time in 5 under CPU stress is telling you exactly what kind of bug it is. The spread of outcomes isn't noise around the real answer. It *is* the answer.

**Instrument the competitors, not the outcome.** Don't log "test failed." Log what's racing: timestamps on both operations, the order things actually arrived in, load on the machine at the time. You're not trying to see which face the dice landed on. You're trying to see what's bouncing off what.

**Once you know what's racing, pick how it's allowed to end.** You have real options, and none of them is "hope":

- **Serialize it.** Lock the resource so only one thing acts at a time. Simple and correct, but every lock is a place someone can wait forever, as the abandoned-tab problem shows. Keep the lock as short as the moment of landing, the way MediaWiki does.
- **Make it [idempotent](https://en.wikipedia.org/wiki/Idempotence).** If running the operation twice has the same effect as running it once, it stops mattering who gets there first, or whether a retry doubled it up.
- **Make the write conditional.** Remember what you started from, and only succeed if it's still true. That's the Wikipedia approach, and it turns silent data loss into a conflict you can handle.
- **Converge instead of promising.** Design the system to settle into a correct state [eventually](https://en.wikipedia.org/wiki/Eventual_consistency), and be honest that "right now" might be mid-bounce.

None of these make the system deterministic. They make the indeterminacy safe.

## Decide How It's Allowed to End

Go back to that flaky test one more time, the one with the ticket that never closes.

The instinct to re-run it comes from a reasonable place. Most of the time, the answer is out there and another look is the right move.

But some answers aren't out there yet. Schrödinger built his box to show how absurd that idea sounded. It took physicists nearly thirty years to figure out how to test it, and another fifty to close the loopholes. The verdict: the universe really does make some outcomes at the moment of interaction instead of storing them in advance.

Your codebase isn't quite that strange. But when an outcome depends on several moving parts landing in some order, there is no "real" result to uncover by staring harder. There are only the possible endings, and the question of which ones you're willing to allow.

So the next time your Schrödinger's bug shows up, don't ask "what's the real answer?" Ask what's racing, and decide how you want it to end.

If you want the video version, box and dice included (and yes, we do open the box), it's [on YouTube](https://www.youtube.com/watch?v=PK6k6O-NbRc). There are more physics laws hiding in our software on the channel, so subscribe if you'd like to see the rest. And if you've got a flaky test story, especially one that turned out to be a race condition hiding in plain sight, [tell me](https://moriel.tech/contact). I want to hear the one that took the longest to catch.
