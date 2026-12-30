---
title: "Robot World Models: LeWM and VLAs from Scratch"
tags: [Robotics, World Models, JEPA]
description: "Thirteen notebooks on robot control, a JEPA world model (LeWM) and a small VLA, all small enough to train on a laptop. This page has a planner demo."
status: Live
started: 2026
order: 1.5
---

**[Read the lectures ↗](https://uddhavp22.github.io/robot-world-models/)** · [code on GitHub ↗](https://github.com/uddhavp22/robot-world-models)

## Motivation

I thought world models and VLAs were interesting so I wanted to learn them in the simplest possible way. I also didn't know much about robotics or control going in. Compute is hard to get and it's hard to train these models at a meaningful scale here, which is a big reason I made everything small enough to run on a laptop.

## Policies and world models

The notebooks cover two ways of choosing an action. A policy maps the camera image directly to an action and is trained on expert demonstrations. A VLA is a policy that also takes a language instruction. A world model predicts what the table will look like after an action. It doesn't choose anything, so a planner samples many action sequences, rolls each one out through the model and plays the start of the one that ends closest to the goal. LeWM is a world model of this kind, trained from pixels with a JEPA loss and SIGReg.

## Planner demo

The demo runs that planning loop, model predictive control, on the table from the lectures.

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

The dark disc is the gripper and the goal is to get the block onto the dashed ring. At each decision the planner samples action sequences and rolls them out, which gives the thin lines. It scores each rollout by how close the block ends to the goal and plays the first 5 steps of the best one, the thick line. Then it replans from the new state. You can drag the block, the gripper or the goal while it runs.

Things to try include:

- Set the samples to 2. The block still gets there most of the time, but it takes around 12 seconds where 32 samples take about 2. Most decisions have no rollout that moves the block closer, so the gripper waits.
- Set the horizon to 5 steps and drag the goal to the far side of the block. No rollout gets the gripper around the block in 5 steps, so they all score the same and the gripper never moves. The LeWM authors name short horizons as a main limitation of their model too.

The rollouts in this demo use the true physics of the table. In the lectures the same loop runs on LeWM, which has to learn the dynamics from images first.

## Lectures

- **[Control](https://uddhavp22.github.io/robot-world-models/00_the_loop.html)**: feedback control, LQR, and planning with a model using CEM and MPC
- **[World models](https://uddhavp22.github.io/robot-world-models/03_learned_dynamics.html)**: learning the dynamics from data, JEPA and representation collapse, SIGReg
- **[LeWM](https://uddhavp22.github.io/robot-world-models/06_lewm_from_scratch.html)**: building and training the model, planning in latent space toward a goal image, and probing what the model has learned
- **[VLAs](https://uddhavp22.github.io/robot-world-models/09_imitation.html)**: imitation learning, action chunks, flow matching, a small VLA, and both models on one table

Each notebook has the math, code that runs and a short animation, and most end with exercises.

## Results

- With the goal given only as an image, planning with LeWM solves 70% of the tasks. The same planner with the true physics solves 77%.
- The small VLA succeeds on 85 to 96% of the pushes it was trained on, and on 84% and 73% of two held-out instructions.
- Reranking the VLA's proposals with LeWM lifts a weak VLA from 72% to 81% and does nothing for a better one. On the two held-out instructions it makes the weak VLA worse and doesn't help the better one, because the value function that scores the rollouts never saw those instructions either.

## Limitations

These are small models on a simulated table. The VLA has an 18-word vocabulary and no pretrained language or vision backbone, so the numbers don't say how the full-size systems compare.
