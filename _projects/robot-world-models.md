---
title: "Robot World Models: LeWM and VLAs from Scratch"
tags: [Robotics, World Models, JEPA]
description: "Thirteen notebooks I made in order to learn robot control, world models, LeWM and VLAs by building all of it at toy size. Everything runs on a laptop and the lectures can be read as a website."
status: Live
started: 2026
order: 1.5
---

**[Read the lectures ↗](https://uddhavp22.github.io/robot-world-models/)** · [code on GitHub ↗](https://github.com/uddhavp22/robot-world-models)

## motivation

I've been trying to learn more about reinforcement learning and robotics, but I didn't know much about control or world models going in. I wanted something where I could run mini projects and see how it all works instead of only reading about it, which turned into a series of thirteen notebooks where everything gets built at toy size.

The part of this project that connects to my other work is LeWM, because LeWM is a JEPA world model trained from pixels and it uses the same LeJEPA idea that Laya uses for EEG.

## what's in it

The series starts with a cart on a rail and ends with two small models that share one simulated table.

- **Control**: feedback, where the gains come from, and planning by searching through imagined futures
- **World models**: learning the physics from data, why predicting pixels goes badly, collapse, and SIGReg
- **LeWM**: building and training the model, reaching a goal that's only given as a photo, and checking how much the model can be trusted
- **VLAs**: copying an expert, action chunks, flow matching, and a small VLA that does what you type

Every notebook has the math, code you can run and a few exercises that check themselves. The front page of the website also has the table from the lectures and you can push the blocks around with your mouse.

## results

On the toy table LeWM reaches 70% of the goals that are only given as a photo, compared with 77% for a planner that knows the true physics. The small VLA succeeds 85 to 99% of the time on instructions it was trained on and 73 to 84% on two instructions it never saw.

Combining the two models gave mixed results. Letting LeWM choose between the VLA's proposals lifts a weak VLA from 72% to 81% but it doesn't change anything for a good VLA, and on the unseen instructions it makes both VLAs worse. The last lecture goes through why that happens.

## caveats

These are toy-sized models on a toy table. The VLA knows 18 words and has no pretrained language or vision model inside it, which means none of these numbers say anything about how the real systems compare.
