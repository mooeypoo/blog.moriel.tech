---
title: "AI Is Reopening a Gap We Spent Decades Trying to Close"
date: 2027-01-03
description: "AI can make two engineers more productive and still widen the gap between them. Which one are we using to set expectations for everyone else?"
tags:
  - Gen AI
  - Localization
  - Tech Industry
image: ../../assets/images/posts/ai-engineering-gap.png
video: DwxRI6Pd0mY
videoEmbed: true
---

I think we’re well on our way to creating a two-tier software engineering industry.

And, ironically, I think we’re going to do it by making software development accessible to more people than ever before.

If you give two engineers an AI tool that helps both of them do their jobs, but helps one of them considerably more, you’ve managed to increase productivity *and* widen the gap between them.

Now, when the pressure’s on to ship faster because, well, everyone has AI now, which of those two engineers are you using to set your expectations for productivity?

Which one are you promoting?

That’s where I worry we’re going to undo decades of work. And we had some pretty good reasons for doing that work.

## The internet made my world bigger

One of the things I’ve always loved about the internet is how much bigger it made my world. I could learn from people I’d never have had an opportunity to meet, argue with them about how to solve a problem, and then go off and build something with them that someone halfway around the world could use.

I’ve been lucky enough to spend most of my career doing exactly that. Including, for better or worse, the arguing.

Of course, the internet also made it possible for me to invite people from six different countries to a meeting at 3am their time.

Figuring out that we should probably write down what we were proposing and give people a chance to weigh in while they were actually awake, *before* we made a decision, took a little more work.

Over the years, we’ve translated technical documentation, figured out how to work across time zones, and had some fairly uncomfortable conversations about what we consider evidence that someone’s a good engineer.

## We all speak English in tech, right?

English isn’t my first language. I’ve lived in the US for twenty-five years, studied in English, built my career in English, and apparently decided I wasn’t doing quite enough communicating in English, so I started a blog and a YouTube channel. In English.

I’m a big fan of having a common language. At some point, those of us working together do need to understand each other. English works pretty well for that, and I’d love for more people to have the opportunity to learn it.

But I still think in more than one language. And working in a second language can take [additional mental effort](https://doi.org/10.1057/jibs.2014.26), even when you speak it well.

My team has to read my architecture proposal, so I write it in English. While I’m still figuring out why the solution I’m proposing makes me vaguely uncomfortable, though, I can scribble on a whiteboard, talk to myself or explain the problem to a rubber duck in whatever combination of languages makes sense to me.

These days, my rubber duck can go through the code with me and challenge my assumptions. I can even write the proposal in the language I’m most comfortable in and have the AI help me explain it to my colleagues in English.

That’s *fantastic*. Think about how much easier that could make it for someone to contribute to a technical discussion when they’re less comfortable using English in a professional setting.

So, why would I care what language my rubber duck speaks?

![A very serious yellow rubber duck wearing a headset faces a laptop, surrounded by colorful speech bubbles.](../../assets/images/posts/rubber-duck.png)

## Apparently, some thoughts are more expensive than others

I came across [an example from the folks at Language Mosaic](https://languagemosaic.org/blog/the-tokenizer-tax) that I particularly enjoyed, given the sentiment.

> People should benefit from AI, regardless of the language they speak.

A tokenizer breaks that sentence into pieces called tokens. They take up space in the model’s context window, and many AI services charge by the token.

With the tokenizer in their example, that sentence takes up 13 tokens in English. In Amharic, it takes up 78.

Now, comparing one sentence across languages is a pretty terrible way to establish a general pattern.

So, naturally, I tried another 1,012.

I ran the English sentences and 24 professional translations from the [FLORES-200 devtest set](https://github.com/facebookresearch/flores/tree/main/flores200) through [OpenAI’s tiktoken](https://github.com/openai/tiktoken), using the `o200k_base` tokenizer. Here’s a sample.

<token-comparison>

For the same 1,012 sentences, Spanish took 1.32 times as many tokens as English, Hebrew took 1.48, and Hindi took 1.57. Greek took more than twice as many. Amharic took 5.78 times as many. The table below compares the languages and lists the exact token counts.

</token-comparison>

Every one of the 24 translations took more tokens than English.

Does that mean it costs almost six times as much to build an application in Amharic? No. For one thing, my agent spends an awful lot of time reading code.

It does mean I can fit considerably fewer bug reports, requirements and customer comments into the same context window if they’re written in Amharic.

What counting tokens can’t tell me is whether I got a decent answer.

[Researchers](https://arxiv.org/abs/2607.14816) gave three AI models 460 Python and Java tasks described in five human languages. How often the generated code passed the tests varied with the language of the prompt, the model and whether it was writing Python or Java.

Interestingly enough, English didn’t always win.

Which makes the whole “just translate it into English” recommendation a little more complicated. [Sometimes translating helps. Sometimes you’d have been better off asking in the original language.](https://arxiv.org/abs/2604.16937)

And how would you know? Are you regularly asking your coding agent to solve the same problem in four different languages and comparing the results?

I’m certainly not.

For Amharic, translating might well get me a better answer today. In that last study, it helped most with languages that models have had less training data for.

But if my team speaks Amharic, my customers speak Amharic, and the product we’re building is in Amharic, why would English be a dependency at all?

https://www.youtube.com/watch?v=DwxRI6Pd0mY

*If you’d rather watch, I made a video about what this looks like on an engineering team, including how that sentence gets split up.*

## Haven’t we done this before?

Language is one of the things that can affect how much practice you get with these tools. Then there’s the fairly mundane question of whether you can afford to spend your evenings playing with them.

Remember when we’d ask junior engineers for their GitHub profiles so we could see what they’d built in their spare time?

I understand the appeal. I’d much rather talk to someone about a project they’re excited about than watch them reverse a linked list on a whiteboard.

The trouble was what we inferred from an empty profile. Someone working a second job or caring for a family could be just as excited about software development as I am and have considerably less time to indulge that excitement for free.

As I wrote in [The Junior Developer Collapse](https://blog.moriel.tech/posts/junior-dev-collapse/), AI can also help people get started. Imagine exploring your first codebase with nobody around to help. Being able to ask seventeen follow-up questions is a pretty big deal.

### Experience, opportunity, and the trouble telling them apart

If your team uses AI, it makes sense to see how a candidate works with it. But if I give two candidates an hour and one’s spent six months experimenting with the paid version of my favorite coding agent, I’d be fairly surprised if they *didn’t* get further.

How much of that difference will still be there after I’ve paid both of them to use it for a month?

I don’t know. Neither do you. And if we only hire the first one, we’re unlikely to find out.

We have very little say in how much time, money or access to tools that work well in their language each candidate had before the interview. We get to decide how much weight to give that head start.

And, incidentally, are we still rewarding it when we evaluate the people we’ve *already* hired?

## Who do we lose in the process?

A while ago, I [asked two AI coding agents to build an application](https://blog.moriel.tech/posts/genai-localization-experiment-intro/) and then iteratively added requirements, including support for Hebrew, Arabic and Farsi.

By the time I was done, if you entered a Hebrew name, one application gave you the username `@`. The other gave you `@user10`.

Both agents had added Hebrew support. Neither had revisited the code that generated usernames.

Now, I’ve spent enough time dealing with [right-to-left bugs](https://rtl.wtf/) to tell you that human beings are perfectly capable of making those mistakes all on our own.

We’re also pretty good at catching each other doing it. Someone who’s had their name butchered by software their entire life has a decent chance of asking what happens to it when you’re still discussing how to generate a username. That’s a ridiculously cheap time to find out you have a problem.

Yes, I think giving people a fair shot at participating in this industry is the right thing to do. I also want to ship a product that works in the markets we’re spending money trying to reach.

[A study of 7,600 London firms](https://doi.org/10.1111/ecge.12016) found that firms with culturally diverse leadership were more likely to introduce new products, and identified particular advantages in reaching international markets. A [review of 108 studies](https://doi.org/10.1057/jibs.2009.85) found both more creativity and more conflict in multicultural teams.

Part of my job as an engineering lead is making it possible for those disagreements to improve the product. I’d much rather have the argument about usernames with a colleague than with a customer who’s just discovered we’ve completely mangled their name.

### We’ve automated some of our assumptions

We’ve spent decades writing guidelines and building internationalization libraries to help us catch these mistakes.

We’ve also written a whole lot of code that ignores those guidelines.

Coding models can learn from both. I can’t tell you which examples influenced either agent. What I find fascinating is that the same tool that can help me fix a bug like this can quite confidently introduce it in the first place.

I can ask the agent to check whether the username generator handles Hebrew characters. But how did I know to ask about the username?

If my idea of supporting Hebrew is to translate the interface and flip the layout, I can check every single thing I asked the agent to do, be absolutely delighted with the results, and ship a registration form that can’t handle my own name.

That’s the trouble with asking AI to help me catch everything I’ve missed. At some point, I have to know enough to recognize what’s missing from the answer.

Or I need to be working with someone who does.

And this is where I get worried. We’re making it easier to reproduce assumptions we’ve spent years trying to catch, while potentially making it harder for the people who’d challenge them to have a say in what we build.

Think back to that team building software in Amharic. What happens when the extra cost of working in your own language applies to an entire community of developers? The [UN Development Programme](https://www.undp.org/asia-pacific/publications/next-great-divergence) has been looking at the risk of AI widening gaps between countries. One question I keep coming back to is who gets to build the software that community depends on.

## What do we do about it?

I ran those 1,012 sentences through an older tokenizer, too. With `cl100k_base`, the Hindi text took 4.76 times as many tokens as English. With the newer one, that dropped to 1.57.

Hindi didn’t change. Somebody changed the software.

I talk a lot about human-centered software development. Occasionally, I think we forget that the people building the software are also humans using software.

**When we interview people**, give them access to the tool and time to get familiar with it. Hand them a plausible AI-generated solution with a bad assumption in it. What do they check? How do they establish that their fix works? If knowing a particular agent matters on day one, score that separately.

**When we evaluate engineers for promotion**, consider that registration form. One engineer built it. Another caught the assumption that would have broken it for an entire market. Whose contribution showed up when we measured productivity?

**When we roll out tools**, give people time to experiment on the clock. Before adjusting delivery expectations, try a few real tasks in the languages people work in. Measure how long it takes to get a usable result, including the time spent translating, checking and fixing it.

**When we buy those tools**, insist that vendors demonstrate how their models perform in the languages and contexts we care about. Ask whose examples they train on, how they evaluate the results, and what they’re doing about the gaps. Put those requirements in the contract and check them again at renewal. If a model developed for the market we’re serving does a better job, consider switching, adapting it or running it ourselves.

If a vendor tells us they support Hebrew, we should get to say what we expect “support” to mean. I have a registration form they can try.

**When we build products**, involve people from those markets while we’re still deciding what to build. Turn the assumptions they uncover into requirements and tests our agents will have to deal with on the next iteration, too.

Under pressure to ship, it’s incredibly easy to look at a perfectly reasonable solution and move on. I do it. Having something hand me a perfectly reasonable solution in seconds gives me a whole lot more opportunities to do it.

If you’re in a position to make any of those decisions, I’d argue that paying attention to who benefits from them is part of your job.

We’re rewriting interview questions, setting budgets and deciding how much faster we expect our teams to deliver *right now*. I’d really rather we didn’t spend the next twenty years fixing things we could have anticipated today.

![A team of engineers works together with a robotic arm to assemble a globe from interconnected puzzle pieces.](../../assets/images/posts/building-the-world.png)

I’d love for someone halfway around the world to be able to take an idea, use AI to figure out how to build it, and put something out into the world that would never have occurred to me to build.

For all I know, I’m going to be one of their customers.

That was always my favorite part about the internet making my world bigger. Other people got to build it, too.

And if we want to keep benefiting from what people all over the world bring to this industry, it’s up to us to keep making it easier for them to get in and have a say in what we build. Deliberately.

We’ve done it before. We can do it again.
