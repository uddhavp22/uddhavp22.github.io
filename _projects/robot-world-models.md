---
title: "Robot World Models: LeWM and VLAs from Scratch"
tags: [Robotics, World Models, JEPA]
description: "Thirteen notebooks where I build robot control, a JEPA world model and a small VLA at toy size in order to learn how they work. The project page has a planner you can play with."
status: Live
started: 2026
order: 1.5
---

**[Read the lectures ↗](https://uddhavp22.github.io/robot-world-models/)** · [code on GitHub ↗](https://github.com/uddhavp22/robot-world-models)

## motivation

I've been trying to learn more about reinforcement learning and robotics, but I didn't know much about control or world models going in. So the main goal of this project was to build every piece at toy size and see how it works instead of only reading about it. It turned into thirteen notebooks that start with a cart on a rail and end with two small models sharing one simulated table, and all of it runs on a laptop.

The part that connects to my other work is LeWM. LeWM is a JEPA world model trained from pixels and it uses the same LeJEPA idea that Laya uses for EEG, so I wanted to see what that idea looks like when the model also has to act.

## the two ways a robot can decide

Everything in the series comes down to two ways of picking an action.

- **React.** A network looks at the camera and the instruction and outputs the action directly, because it has seen an expert do something similar. This is what a VLA does.
- **Imagine.** A network learns what the table will look like if the robot does something. That network doesn't tell you what to do, so you imagine a lot of futures, score them and play the start of the best one. This is what a world model like LeWM is for.

The second one is easier to understand by watching it, so here it is running in your browser.

<link rel="stylesheet" href="{{ '/assets/css/rwm-demo.css' | relative_url }}">
<div class="rwm" id="rwm-demo">
<canvas class="rwm-table" width="720" height="720" role="img" aria-label="A square table seen from above with a dark gripper, a rust-colored block and a dashed ring that marks the goal. Thin lines show the futures the planner imagines and a thick line shows the one it chose."></canvas>
<div class="rwm-panel">
<label class="rwm-row"><span>futures imagined per decision</span><output data-rwm="futures-out">32</output><input type="range" data-rwm="futures" min="0" max="7" step="1" value="5"></label>
<label class="rwm-row"><span>how far ahead it imagines</span><output data-rwm="ahead-out">30 steps</output><input type="range" data-rwm="ahead" min="1" max="10" step="1" value="6"></label>
<p class="rwm-status" data-rwm="status">This demo needs JavaScript to run.</p>
<p class="rwm-count" data-rwm="count"></p>
<div class="rwm-buttons"><button type="button" data-rwm="new">new table</button><button type="button" data-rwm="pause">pause</button></div>
</div>
</div>
<script src="{{ '/assets/js/rwm-demo.js' | relative_url }}" defer></script>

The dark disc is the gripper and it wants the block on the dashed ring. At each decision the gripper imagines the futures drawn as thin lines, scores each one by how close the block gets to the goal, and plays the first 5 steps of the best one which is the thick line. Then it looks at the table again and repeats. You can drag the block, the gripper or the goal while it runs.

Things to try:

- **Fewer futures.** With 2 futures per decision the block still gets there most of the time, but it takes around 12 seconds where 32 futures take about 2. Most decisions have nothing good to choose from so the robot waits.
- **A shorter look-ahead.** Set it to 5 steps and drag the goal to the far side of the block. No imagined future gets the gripper around the block in 5 steps, so every future scores the same and the robot never moves. Short horizons are also the main limitation the LeWM authors report.

The futures in this demo come from the true physics of the table, which is a few lines of code. In the lectures the same loop runs on LeWM, which first has to learn the physics from pictures, and that's where most of the problems show up.

## what's in it

- **[Control](https://uddhavp22.github.io/robot-world-models/00_the_loop.html)**: feedback, where the gains come from, and planning by searching through imagined futures like the demo above
- **[World models](https://uddhavp22.github.io/robot-world-models/03_learned_dynamics.html)**: learning the physics from data, why predicting pixels goes badly, collapse, and SIGReg
- **[LeWM](https://uddhavp22.github.io/robot-world-models/06_lewm_from_scratch.html)**: building and training the model, reaching a goal that's only given as a photo, and testing how much the model can be trusted
- **[VLAs](https://uddhavp22.github.io/robot-world-models/09_imitation.html)**: copying an expert, action chunks, flow matching, a small VLA that does what you type, and then both models on one table

Every notebook starts with a problem, has the math and code you can run, and ends with a few exercises that check themselves.

## results

- LeWM reaches 70% of the goals that are only given as a photo, and a planner that knows the true physics gets 77%.
- The small VLA succeeds 85 to 99% of the time on instructions it was trained on, and 73 to 84% on two instructions it never saw.
- Letting LeWM choose between the VLA's proposals lifts a weak VLA from 72% to 81%. It does nothing for a good VLA, and on the two unseen instructions it makes both VLAs worse.

The reason for the last one is that the world model was fine and the score it was given wasn't. The network that scores the imagined futures had never seen those two sentences either, so it picked the wrong proposals.

## caveats

These are toy-sized models on a toy table. The VLA knows 18 words and has no pretrained language or vision model inside it, so none of these numbers say anything about how the real systems compare.

## open questions

1. How should the score be built so that it handles a new pair of words the way the VLA does?
2. LeWM does badly on goals that are 50 steps away. Does planning in layers fix that, where the planner first picks a halfway point and then plans to it?
3. Does any of this carry over to the real models? I haven't run SmolVLA or the official LeWM code yet.
