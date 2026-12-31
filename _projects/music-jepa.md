---
title: "Automated Music Arrangement with JEPA"
tags: [Music, AI, Self-Supervised Learning]
description: "Using a JEPA to learn representations of music for automated arrangement, where the model takes a melody or a solo piano piece and produces a multi-instrument arrangement."
status: Active
started: 2025
order: 3
---

The goal of this project is automated music arrangement. Given a melody or a solo piano piece, the model should produce an arrangement for multiple instruments.

I want to see if a JEPA can learn representations of music that are good enough to do this. A JEPA predicts the representation of the missing part of the input instead of reconstructing the raw signal, and in vision (I-JEPA, V-JEPA) this gave more semantic representations than pixel reconstruction. For arrangement the model needs to learn the harmony and phrasing of a piece more than the exact sound of each note, so latent prediction seems like the right fit.
