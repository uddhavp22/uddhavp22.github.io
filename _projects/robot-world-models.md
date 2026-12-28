---
title: "Robot World Models: LeWM and VLAs from Scratch"
tags: [Robotics, World Models, JEPA]
description: "Thirteen notebooks I made to learn robot control, world models, LeWM and VLAs by building all of it at toy size. Everything runs on a laptop and you can read it as a website."
status: Live
started: 2026
order: 1.5
---

**[Read the lectures ↗](https://uddhavp22.github.io/robot-world-models/)** · [code on GitHub ↗](https://github.com/uddhavp22/robot-world-models)

## motivation

I've been trying to learn more about reinforcement learning and robotics, and I didn't know much about control or world models going in. So instead of only reading papers I wanted something where I could run mini projects and see how it all works, and that turned into a series of thirteen notebooks where everything gets built at toy size.

The part that connects to my other work is LeWM, which is a JEPA world model trained from pixels using the same LeJEPA idea that Laya uses for EEG.

## what's in it

It starts with a cart on a rail and ends with two small models on the same simulated table.

- **Control**: feedback, where the gains come from, and planning by searching through imagined futures
- **World models**: learning the physics from data, why predicting pixels goes badly, collapse, and SIGReg
- **LeWM**: building and training it, reaching a goal that's only given as a photo, and checking how much to trust it
- **VLAs**: copying an expert, action chunks, flow matching, and a tiny VLA that does what you type

Every notebook has the math, code you can run, and a few exercises that check themselves. The front page also has the table from the lectures, and you can push the blocks around with your mouse.

## results

On the toy table, LeWM reaches 70% of goals that are only given as a photo, and a planner that knows the true physics gets 77%. The tiny VLA succeeds 85 to 99% of the time on instructions it was trained on, and 73 to 84% on two it never saw.

Combining them was kind of disappointing honestly. LeWM lifts a weak VLA from 72% to 81%, does basically nothing for a good one, and makes both of them worse on the unseen instructions. The last lecture goes through why.

## caveats

These are toy-sized models on a toy table. The VLA knows 18 words and has no pretrained language or vision model inside, so none of these numbers say anything about how the real systems compare.
