---
title: "Navigate, Don't Block: Describing Risk So Your Team Can Move"
date: 2027-01-12
tags:
  - Tech Industry
  - Architecture
  - Gen AI
section: engineering-at-speed
order: 3
description: "\"That's too risky\" is usually a real concern in a form nobody can use. The job isn't to stop the team. It's to map what's ahead, so everyone can see the way through."
image: ../../assets/images/posts/navigate-dont-block.jpg
---

"We can't do that. It's too risky."

You've heard this in a planning meeting. You've probably said it. And most of the time, the person saying it is right about something. The migration really could corrupt data. The dependency really does behave strangely under load. The timeline really doesn't leave room for surprises.

The concern is usually real. The problem is the form it takes.

"Too risky" is a wall. It tells the team where they can't go, and nothing about where they can. And the team still has somewhere they need to go.

There's another way to say the same concern, and it doesn't stop anyone. It's a map.

## Blocking doesn't stop the team

Here's the uncomfortable part. The team needs to ship. That doesn't go away because someone raised a concern. The destination exists whether or not everyone has agreed on the route, and in practice, the team will find a way to get there.

The only open question is whether the engineer who knows where the ground is soft gets to help figure out how. If not, the team eventually stops asking and finds someone who will help them move.

I wish that weren't true, but it is. The engineer who keeps closing doors doesn't stop the journey. They just stop being invited to plan it.

And that's the worst outcome for everyone, including the risk itself. The concern doesn't disappear when that person leaves the room. It just stops being said.

## Some blocking is anxiety with nowhere to go

Not all blocking is stubbornness. A lot of it is anxiety: a vague sense that something could go wrong, a reluctance to ship anything less than perfect, a habit of raising concerns without being able to say what would resolve them.

In [The Old Habit That Makes Great Engineers, Even in the AI Age](/posts/think-in-delivery), I argued that the attitude behind good delivery isn't anxiety, and that anxious speed produces worse work. Anxious caution has the same problem: it produces vague warnings, and vague warnings produce stalls, because nobody can act on a feeling.

The fix isn't to worry less. It's to make the worry specific.

"Something about this migration scares me" gives nobody anything to do. "If this migration fails halfway through, we'll have rows in two formats and nothing will tell us" is an obstacle with a shape, and a team can work with a shape. It can add a check, split the migration, or plan the rollback.

Being precise is often the way out of the anxiety, too. A specific obstacle is much easier to live with than a general sense of doom.

## A map, not a wall

Between where a team is now and what it's trying to ship, there's terrain: technical decisions that could go wrong, dependencies that might not behave, architectural choices that will be hard to walk back, timelines with no slack. Some of it is visible from the start. Some only becomes clear as you move. Some you won't see until you're standing in front of it.

Risk assessment is the work of mapping that terrain. Not cataloguing everything that could possibly go wrong, and not deciding whether to make the trip at all. Just building the clearest picture you can of what lies ahead, so the team can find the best way through.

A map doesn't stop you from traveling. It shows where the hard parts are, what your options are when you reach them, and what each option costs. That's all a good risk assessment does. Your goal is the same as everyone else's: get there. The question is what it will take.

None of this is new. In his [2015 letter to Amazon shareholders](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm), Jeff Bezos split decisions into one-way doors, which deserve slow and careful deliberation, and two-way doors, which you can walk back through if you don't like what's on the other side. His warning was about using the heavy process for everything, which he said leads to "slowness, unthoughtful risk aversion."

Risk works the same way. Treat every risk like a one-way door and the team grinds to a halt. Treat every risk like a two-way door and eventually someone walks through one that locks behind them.

Telling them apart is the job. That's what the map is for.

## What goes on the map

Not all risks deserve the same attention. A few questions help sort them.

### How bad, and how recoverable?

Some obstacles are serious: a schema change that could corrupt existing data, a missing permission check that leaves a security hole, an API change that breaks contracts other teams depend on. These are worth slowing down for.

Others are minor: code that works but could be cleaner, a feature that ships incomplete but safe, a variable name someone would have picked differently. Worth noting, not worth treating as cliffs.

Engineers who mark everything as a cliff eventually find that nobody reads their maps.

### How far does it spread?

A bug that takes down an internal admin tool is a different problem from one that takes down the login page for every user, even when the underlying cause is identical. A risk with a small blast radius can often be managed in place. One that touches core infrastructure, or most of your users, needs a more careful route before the team commits to it.

### How quickly would you know?

A crash that shows up immediately and loudly is far easier to manage than a bug that quietly corrupts data for three weeks before anyone notices. A hidden obstacle is more dangerous, not because it's necessarily worse, but because by the time you find it, you may be too far down the wrong path to turn back easily.

This question matters more when an agent wrote the code. Generated code tends to arrive looking finished: it compiles, it's tidy, and it often comes with a full set of passing tests. But tests only check what someone thought to check, and the failures they don't cover are exactly the quiet ones. So it's worth asking directly: if this were wrong, what would tell us, and how soon?

### What would it cost to turn back?

A database schema added early in a project, before anything depends on it, can often be changed in a day. The same schema six months into production, with other systems built on top of it, might take a quarter to undo. Both are technically reversible. They are not the same kind of problem.

That's what the one-way/two-way split can hide. Most doors aren't simply one or the other. They get heavier the longer you leave them open. The map should say how expensive the return trip would be, and when that cost starts climbing, because the team needs that before choosing a route, not after.

### Who carries it?

The person who decides to accept a tradeoff and the people who live with it are often not the same. A tech lead accepts some technical debt in a planning meeting; the team carries it through every sprint after. An architectural shortcut that looks clean from a distance can mean years of working around it for whoever comes next.

When a path looks manageable, ask: manageable for whom, and for how long?

Listing risks is getting cheap. Ask an agent what could go wrong with a design and it'll give you a long, reasonable list in seconds, and that's genuinely useful. But deciding which of those risks matter here, for this team, and who will end up living with them, is a judgment about your system and your people. That part is still yours.

## Describe the cost. Don't decide it for everyone.

A map is only useful if the right people are reading it.

The engineer's role here is the navigator's: read the terrain, mark what's ahead, describe the route options and what each one costs. That means being specific. Not "this is risky," but "this path risks data loss and would take about a quarter to recover from. There's an alternative that adds two weeks and keeps us on safer ground."

That sentence gives the driver something to work with.

The driver is whoever owns the destination: the product lead, the team lead, whoever decides how the team gets there. Their job is to weigh the routes and choose. They might decide the expensive path is worth it. They might find a way to bring the cost down. They might take the longer route. What they need from you is an accurate picture of the terrain, not a decision made on their behalf.

This is where a lot of blocking hides. "We can't take that route, it's too expensive" skips a step. The cost is yours to describe. Whether it's too expensive is usually theirs to decide, because they often have context you don't: budget, timeline pressure, a commitment to a customer, a strategic bet you haven't heard about yet.

That doesn't mean deferring on everything. Technical correctness, security, and data integrity are engineering calls, and you should make them. But whether a tradeoff is worth it is almost always a shared decision. The navigator who tries to make it alone ends up driving from the passenger seat, and that helps nobody.

### Pointing at the danger is half the job

None of this means "describe the risk, hand it over, and accept whatever happens." Some obstacles are serious, and some decisions really would be expensive to walk back. You're right to push hard on those.

The question is how. "We can't do this" isn't enough, because the team still has to get somewhere. The more useful question is what it would take to get through it, go around it, or make it smaller. That's a concern the team can act on.

And if something truly can't be crossed, the question shifts again: is there a nearby destination that gets the team close enough to where it needed to go? Not every compromise is a failure. Sometimes the most valuable thing a navigator can offer is an alternative, so the driver can decide whether it's worth taking.

### When you're the one driving

Sometimes you're both navigator and driver: a tech lead making an architectural call, an engineer deciding how the system they own should change. The temptation there is different. It's to optimize for the road instead of the destination: the cleanest architecture, the most elegant design, the most extensible version for whoever comes next.

Those things matter. But the point is arriving. Sometimes the best road is the one that actually gets the team there, not the one with the nicest view.

## The map isn't finished when the work starts

A risk assessment made at the start of a project is a snapshot, not a contract. The terrain shifts as you move through it. A dependency that looked stable turns out to have edge cases. A concern that seemed serious dissolves once you understand the problem better. Something that looked simple turns out not to be.

So some of the map has to be drawn on the way.

For the parts you can't see yet, send a scout: anything that reduces uncertainty cheaply before you commit. A time-boxed spike on a dependency nobody fully understands. A prototype of the risky part before building everything around it. A small release that gets real signal from real users. And scouting has never been cheaper: as [Slice, Don't Hack](/posts/slice-dont-hack) put it, a throwaway prototype that used to cost days can now cost an hour. The goal is to turn a blank space into mapped terrain while changing course is still cheap.

For the surprises nobody knew to look for, design so the damage stays small. Smaller steps toward uncertain ground mean problems show up before you're fully committed. Good observability means you see them early. A working rollback means recovery is fast. All three keep the cost of being wrong low enough that the team can keep moving with confidence.

Then keep reading the terrain. Risk assessment isn't a gate the team passes through once and leaves behind. It travels with them. A risk that surfaces early, when changing direction is cheap, is a very different problem from the same risk surfacing late. Not a heavy process, just a habit: as the work moves, ask whether the picture has changed and whether the route still makes sense.

## You own the map, even for code you didn't write

There's one more reason this matters now. AI makes it easy to produce much more change, much faster. Every one of those changes crosses some terrain, and someone still has to read the map.

"The agent wrote it" isn't an entry on the map. If you're the one shipping it, the risks in it are yours to describe, just as they would be if a teammate had written it and you'd approved the review. An agent can be a great scout and a useful second pair of eyes on what might go wrong. It can't stand in front of your PM and explain what this route costs, how soon you'd know if it went wrong, and who'd be woken up when it did.

That's the navigator's job, and it doesn't shrink when the typing gets faster. If anything, it's most of what's left.

## Where this breaks

I'd be doing the thing I'm arguing against if I pretended this framing has no edges.

**Some things really are walls.** A security hole, a path to corrupting user data, a change that breaks something other teams depend on without warning: these aren't route options for someone else to weigh. Say no, clearly. Then, if you can, still offer a way through, because "no, but here's what would make it safe" moves a team in a way that plain "no" doesn't.

**Navigating isn't rubber-stamping.** Describing the cost and stepping back is right for most decisions. On the true one-way doors, push hard, and keep pushing until you're sure the driver understands what's on the other side.

**Mapping can become its own stall.** A risk register nobody reads, or an analysis that's never quite finished, blocks a team just as well as a flat "no" does. Map to the level of detail the decision needs, then stop. You can update the map later. That's the point of it.

**And sometimes the driver reads your map and picks a route you wouldn't have.** That's not a failure of the map. What you do next, once the decision has gone the other way, is a different skill, and a big enough one that it deserves its own space.

## A small field kit

A few questions I find myself asking whenever something feels risky:

- How bad is it if this goes wrong, and how recoverable?
- How far would it spread?
- How quickly would we know?
- What would it cost to turn back, today and in six months?
- Who would carry it?
- What's the cheapest way to find out before we commit?

None of them is a rule. Together, they usually turn "this feels risky" into something a team can actually decide about.

## Caution in service of movement

Risk doesn't go away when you describe it differently. Hard decisions are still hard, uncertain ground is still uncertain, and some paths really are more expensive than others. What changes is what your caution does.

An engineer who maps the terrain, describes what they find, proposes ways through, and keeps updating the picture is doing something very different from one who flags danger and waits. They're the person the team wants in the room when the route gets decided, because their warnings come with directions.

That's the shift. Not less caution, but caution in service of movement. The team is going somewhere either way. The map is how you help them get there.

Navigate, don't block.
