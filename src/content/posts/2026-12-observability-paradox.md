---
title: "The Observability Paradox: Watching Your Code Changes It"
date: 2026-12-30
tags:
  - Architecture
  - Localization
section: physics-of-software
order: 4
description: Every log line, metric, and trace changes the system it measures. Physics has known why for a century, and it tells you exactly where that cost hurts most.
image: ../../assets/images/posts/observability-paradox.png
video: _RRPSfjGkwU
---

"Can we just add a log line here?"

It's one of the most reasonable requests in software. It's one line. It helps someone debug a problem, or answer a question from product, or finally figure out why that one endpoint is slow on Tuesdays. Saying no to it feels petty.

So we say yes. And then we say yes again, to the metric, and the trace span, and the timer around that function someone is curious about. Each one is small. Each one is reasonable.

And each one changes the system it was added to.

Not in a "might, under rare conditions" way. In a "that's how measurement works" way. You can't find out what a system is doing without interacting with it, and interacting with it changes it. That's not a quirk of logging libraries. It's one of the oldest and strangest ideas in physics, and once you see it there, you'll start noticing exactly where it costs you in code.

## To Observe Anything, You Have to Interact With It

Let's start with something most of us sit in front of every day: the camera on a video call.

That camera isn't pulling a picture of you out of thin air. The light in your room, from a lamp, a window, or the glow of your own monitor, is made of photons: tiny packets of energy that also carry a little momentum. They travel out, reach you, and bounce off. A few of those bounced photons land on the [camera's sensor](https://en.wikipedia.org/wiki/Image_sensor), a grid of millions of tiny light-sensitive cells. Each cell counts the photons that reach it, and those counts become the image that shows up on the other end of the call.

Eyes work the same way, by the way. The retina is the original camera sensor: a layer of [cells that fire when a photon lands on them](https://en.wikipedia.org/wiki/Photoreceptor_cell). And it isn't only light. Sonar, ultrasound, and bats all do the same trick with sound: send something out, let it bounce, catch what comes back.

Which means a camera isn't passively receiving information about you. Your room is constantly touching you with light, and the camera is catching whatever bounces back. Every video call is a steady stream of tiny collisions.

You don't feel any of it, of course. A full day of back-to-back meetings has never once nudged anyone out of their chair (out of their mind, maybe, but not out of their chair). The photons are absurdly small compared to you, and the shove each one gives you is so tiny it might as well not exist. You're a mountain, and they're specks of dust drifting into it.

But "might as well not exist" isn't the same as "doesn't exist." The interaction is real. It's just small relative to you. And that word, *relative*, is where everything interesting happens.

## A Puff of Air Is Nothing, Until It Isn't

Take a tire pressure gauge. To read the pressure, the gauge has to let a little air out of the tire and into itself. There's no other way: the gauge measures the air by taking some of it.

Does it matter? Not at all. A car tire holds so much air that the puff you lose is nothing.

Now do the same thing to a balloon. That same little puff is suddenly a real fraction of what's in there, and the balloon goes noticeably softer in your hand. Try it on a soap bubble, and the act of checking the pressure is the end of the soap bubble.

Same measurement. Same puff. Wildly different outcomes.

But big things aren't *immune* to being measured. Measure a tire enough times and it'll go flat too. The disturbance is always there. What changes is how big it is **as a fraction of the thing you're measuring**. The smaller the thing, the larger that fraction, until eventually the measurement isn't a small addition to the system. It *is* the system.

## Heisenberg's Microscope

Now take that all the way down. Past the balloon, past the bubble, to a single electron.

If you want to know where an electron is, you have to do the same thing the camera does to you: bounce a photon off it. But an electron is not a mountain compared to a photon. They're in the same weight class. So the photon doesn't gently bounce off. It shoves the electron, and changes where it's going.

You learn where the electron *was*. In the process, you've lost track of where it's going, because your looking is what knocked it off course.

You might think the fix is to look more gently: use a "softer" photon. But you can't. Light can only show you [detail about as small as its wavelength](https://en.wikipedia.org/wiki/Diffraction-limited_system). Visible light has a wavelength of [a few hundred nanometers](https://science.nasa.gov/ems/09_visiblelight/); an atom is [about a tenth of a nanometer across](https://en.wikipedia.org/wiki/Atom). To make out anything at that scale, you need light with a much, much shorter wavelength.

And shorter wavelength means *more* momentum per photon. A [photon's momentum](https://en.wikipedia.org/wiki/Photon) goes up as its wavelength goes down.

So the sharper you want the picture, the bigger the nudge you have to give the thing you're looking at.

Werner Heisenberg used exactly this picture [in 1927](https://doi.org/10.1007/BF01397280), imagining a [microscope](https://plato.stanford.edu/entries/qt-uncertainty/) that used gamma rays (light with an extremely short wavelength) to pinpoint an electron. The better the microscope resolves *where* the electron is, the bigger the kick it gives it. Precision and disturbance aren't separate dials. They're the same dial.

(A quick honesty note for the physics folks: Heisenberg's microscope is the *observer effect*, and the uncertainty principle he's famous for [turns out to go deeper](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.109.100404) than "the photon bumped it." Whether that fuzziness is a limit on our measuring or a fact about reality itself is a whole other conversation, and it's getting its own episode. For today, the microscope is all we need.)

It also isn't just about light. You can measure particles by colliding other particles into them, or with magnetic fields, or with radio waves, which are [still photons, just a different flavor](https://science.nasa.gov/ems/). Every one of those runs into the same wall. To observe something, you have to interact with it. There is no interaction-free way to look.

So the rule, in plain terms: **you can't measure something without changing it, and the smaller and more precise the thing, the more that change costs you.**

## Every Log Line Is a Photon

Now let's go back to that log line.

You cannot observe a running system for free. Every log line, every metric, every trace span is an interaction. You're bouncing something off your code to find out what it's doing, and just like the photon, that bounce has a cost.

To be clear, this is not an argument against observability. You need it. Systems you can't see into are systems you can't fix. This is an argument for being *deliberate* about it, because it isn't free, and it's worth knowing where the cost lands.

It tends to land in two places.

**The structural cost.** Say you have a clean expression: input goes in, result comes out, no visible steps in between. Now someone wants to know which branch inside it fired, or how long one part of it took. You can't measure that from outside. You have to break the expression into steps, so there's somewhere to hang the measurement. The behavior hasn't changed, but the shape has, and that new shape stays in the codebase long after anyone stops reading the numbers it produces.

**The overhead cost.** This one is sneakier, because it hides inside something that looks free. Wrap a timer around a function that takes ten milliseconds, and the timer's own cost is a rounding error. Wrap the same timer around a function that takes ten *microseconds*, and the timer may cost more than the function. At that point you aren't measuring the function anymore. You're mostly measuring the timer.

That's the tire and the soap bubble again. Add one metric to a sprawling monolith with a hundred endpoints and years of history, and the system technically feels it, the same way the tire technically loses air. But it disappears into everything else happening in there. Add the same metric to a tight, eleven-line pure function that does one job beautifully, and there's nothing else for it to disappear into. It's not a small addition to a big picture. It's a big piece of a small one.

Which leads to the most uncomfortable part of this whole idea: **the code you're proudest of is the code most vulnerable to being measured.** Your smallest, cleanest, most precise functions are the soap bubbles. That's not irony. That's the physics.

https://www.youtube.com/watch?v=_RRPSfjGkwU

*If you'd rather watch than read, here's the same idea told differently, with a runner who should not have checked their watch and a soap bubble that did not survive the experiment.*

## The Soap Bubble in the Translation Function

Here's the version of this I find especially sneaky, and it comes from my corner of the world: localization.

Almost every multilingual app has some version of a translation function. You hand it a message key and a language, and it hands you back the right string, falling back to English if there's no translation yet. It's usually tiny. It can be a single line:

```js
const t = (key, locale) => messages[locale]?.[key] ?? messages.en[key];
```

It's also one of the hottest paths in the entire app. Every button label, every heading, every error message, every tooltip goes through it. A single page can call it hundreds of times before anything shows up on screen.

Now someone asks a perfectly good question: *which strings are falling back to English for our Hebrew users?* Fair question. Untranslated strings in the middle of an RTL interface are jarring, and you want to know how often it happens.

So the obvious move is to measure it right where it happens:

```js
function t(key, locale) {
  const translated = messages[locale]?.[key];
  if (translated === undefined) {
    metrics.increment('i18n.missing', { locale, key });
    logger.warn(`Missing translation: ${key} (${locale})`);
    return messages.en[key];
  }
  return translated;
}
```

Look at what just happened, through the physics lens.

**The shape changed.** A one-line expression is now a function with a branch, two side effects, and an early return. It does the same thing it did before. It just isn't the same thing anymore. The next person who opens this file has to read past the instrumentation to find the actual logic.

**The overhead landed in the worst possible place.** For a language that's 95% translated, it's a few extra calls per page. For a language you just started supporting, at 40% translated, it's potentially *hundreds* of log lines and metric increments per page view, on the hottest path in the app, for the users who already have the roughest experience.

**And it even disturbed the thing doing the measuring.** Tagging a metric with every message key means [every key-and-language combination becomes its own time series](https://prometheus.io/docs/practices/naming/#labels) in your monitoring system. Thousands of keys times a few dozen languages is a lot of new series for your observability bill to carry. The photon didn't only shove the electron. It shoved the microscope.

None of the people involved did anything wrong. The question was good. The code was the obvious answer. Measured from inside the function, it all looks reasonable. That's exactly why this pattern is so easy to fall into.

So what's the alternative? Ask where the question can be answered from *without* touching the bubble.

"Which keys are missing in Hebrew?" doesn't need runtime measurement at all. It's a property of the translation files. A script in CI can compare the Hebrew file to the English one and tell you exactly which keys are missing, before a single user sees the page, at zero runtime cost.

"Which missing strings do users actually *run into*?" is a real runtime question. But it can be answered a layer up: collect missing keys during a page render, report them once per page instead of once per call, and only do it for a small sample of page views. You'll still get the answer. You'll just get it from the tire instead of the bubble.

![Left: a magnifying glass pressed against a tiny translation function that has swollen with instrumentation and sprays a pile of log lines. Right: the glass looks at the whole right-to-left page from a distance, the function stays a one-liner, and a single tidy report comes out](../../assets/images/posts/observability-paradox-translation.png)
*Left: watching from inside the bubble. Right: watching from one layer up. Same question, same answer, very different cost.*

## Look From One Layer Up

So what do you actually do with this?

**Expect the cost to be biggest where you're proudest.** The small, precise, elegant pieces of your system are the ones a measurement will distort the most. Before instrumenting one of them, ask whether the measurement will be a meaningful fraction of the thing itself.

**Budget observability like a feature.** "Just add a log line" makes it sound like a free side effect. It isn't. It has a cost in shape, in runtime, and in storage, the same as any other feature. Decide on purpose what's worth knowing, instead of saying yes to every request because each one, alone, sounds small.

**Look from one layer up.** When you need visibility into something small and precise, ask whether that visibility belongs somewhere bigger: the caller instead of the function, the request instead of the call, the build instead of the runtime. It's worth knowing that "observability" was [borrowed from control theory](https://en.wikipedia.org/wiki/Observability), where it originally meant whether you can work out a system's internal state *from its outputs*. Not by drilling holes in it. By reading what it already tells you.

**Sample instead of watching everything.** Profilers figured this out a long time ago. An [instrumenting profiler](https://en.wikipedia.org/wiki/Profiling_(computer_programming)) that times every single function call can badly distort small, frequently called functions, which is precisely the code you wanted to understand. A sampling profiler checks in periodically instead, and gets a truer picture by looking less often. Tracing, logging, and metrics [can work the same way](https://opentelemetry.io/docs/concepts/sampling/).

**Measure the measurement.** If you can't tell how much your instrumentation costs, you can't tell how much of what you're seeing is your system and how much is your looking. Benchmark the hot path with and without it at least once.

**Remove what nobody reads.** Instrumentation has a way of outliving the question it was added to answer. Every so often, look at what you're collecting and ask who's still looking at it. A measurement nobody reads is all disturbance and no information.

## Know What the Looking Costs

Go back to that log line one more time.

It's probably still worth adding. Most of them are. The point was never "don't look." The point is that looking is a physical act, with a physical cost, and that cost doesn't spread out evenly. It lands hardest on the smallest, most precise parts of your system, which are usually the parts you were most proud of.

Heisenberg couldn't build a gentler microscope. Neither can we. But we can choose what we point it at, how often, and from how far away.

The moment you instrument a system to understand what it's doing, you've already changed what it's doing. The smaller and more precise the thing you're looking at, the more true that is.

That's the observability paradox.

If you want the video version, runner and soap bubble included, it's [on YouTube](https://www.youtube.com/watch?v=_RRPSfjGkwU). There are more physics laws hiding in our software on the channel, so subscribe if you'd like to see the rest. And if you've got a story about a beautiful piece of code that observability slowly ruined, or a bug that only exists when nobody's watching, [tell me](https://moriel.tech/contact). I want to hear the worst one.
