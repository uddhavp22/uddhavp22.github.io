---
title: "Robot World Models: LeWM and VLAs from Scratch"
tags: [Robotics, World Models, JEPA]
description: "Thirteen notebooks on robot control, a JEPA world model (LeWM) and a small VLA, all small enough to train on a laptop. This page has a planner demo."
status: Live
started: 2026
order: 1.5
---

**[Read the lectures ↗](https://uddhavp22.github.io/robot-world-models/)** · [code on GitHub ↗](https://github.com/uddhavp22/robot-world-models)

I thought world models and VLAs were interesting so I wanted to learn them in the simplest possible way, and I also didn't know much about robotics or control going in. Compute is hard to get and it's hard to train these models at a meaningful scale here, which is a big reason I made everything small enough to run on a laptop. So this is thirteen notebooks that go from basic control to a JEPA world model (LeWM) and a small VLA.

## Policies and world models

The notebooks cover two ways of choosing an action. A policy takes the camera image and outputs the action directly, and a VLA is a policy that also takes a language instruction. A world model only predicts what happens after an action, so to act with one you need a planner that samples many action sequences, rolls them out through the model and plays the one that ends closest to the goal. LeWM is a world model that is trained from pixels.

## Planner demo

The demo below is that planning loop (model predictive control) running on the table from the lectures.

<link rel="stylesheet" href="{{ '/assets/css/rwm-demo.css' | relative_url }}">
<div class="rwm" id="rwm-demo">
<canvas class="rwm-table" width="720" height="720" role="img" aria-label="A square table seen from above with a dark gripper, a rust-colored block and a dashed ring that marks the goal. Thin lines show the planner's rollouts and a thick line shows the one it plays."></canvas>
<div class="rwm-panel">
<label class="rwm-row"><span>samples per decision</span><output data-rwm="futures-out">32</output><input type="range" data-rwm="futures" min="0" max="7" step="1" value="5"></label>
<label class="rwm-row"><span>planning horizon</span><output data-rwm="ahead-out">30 steps</output><input type="range" data-rwm="ahead" min="1" max="10" step="1" value="6"></label>
<p class="rwm-status" data-rwm="status">This demo needs JavaScript to run.</p>
<p class="rwm-count" data-rwm="count"></p>
<div class="rwm-buttons"><button type="button" data-rwm="new">new table</button><button type="button" data-rwm="pause">pause</button></div>
</div>
</div>
<script src="{{ '/assets/js/rwm-demo.js' | relative_url }}" defer></script>

The dark disc is the gripper and the goal is to get the block onto the dashed ring. At each decision the planner samples action sequences and rolls them out (the thin lines), plays the first 5 steps of the best one and then replans. You can drag the block, the gripper or the goal while it runs.

Interesting things to try would be:

- If you set the samples to 2, it still gets to the goal most of the time, however you sacrifice speed because it takes around 12 seconds instead of about 2 with 32 samples.
- If you set the horizon to 5 steps and drag the goal to the far side of the block, the gripper never moves because no rollout can get around the block in 5 steps. The LeWM authors also mention short horizons as a main limitation of their model.

The demo uses the true physics of the table for the rollouts. In the lectures the same loop runs on LeWM, which has to learn the dynamics from images first.

## Lectures

- **[Control](https://uddhavp22.github.io/robot-world-models/00_the_loop.html)**: feedback control, LQR, and planning with CEM and MPC
- **[World models](https://uddhavp22.github.io/robot-world-models/03_learned_dynamics.html)**: learning the dynamics from data, JEPA and representation collapse, SIGReg
- **[LeWM](https://uddhavp22.github.io/robot-world-models/06_lewm_from_scratch.html)**: building and training the model, planning toward a goal image, and probing what it learned
- **[VLAs](https://uddhavp22.github.io/robot-world-models/09_imitation.html)**: imitation learning, action chunks, flow matching, a small VLA, and then both models on one table

Each notebook has the math, code that runs and a short animation, and most have exercises at the end.

## Results

- Planning with LeWM solves 70% of the tasks when the goal is only given as an image, and the same planner with the true physics solves 77%.
- The small VLA succeeds on 85 to 96% of the pushes it was trained on, and it still gets 84% and 73% on two held-out instructions.
- Using LeWM to pick between the VLA's proposals lifts a weak VLA from 72% to 81% but does nothing for a better one. On the held-out instructions it makes the weak one worse, because the value function that scores the rollouts never saw those instructions either.

## Limitations

These are small models on a simulated table. The VLA only knows 18 words and has no pretrained language or vision backbone, so these numbers don't say anything about how the full-size systems compare.
