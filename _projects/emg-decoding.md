---
title: "EMG Decoding with the Meta Neural Band"
tags: [EMG, BCI, Triton NeuroTech]
description: "Decoding the Meta Neural Band signal: gesture classifiers, smart home control, and now a realtime pose regression model."
status: Active
started: 2026
order: 0.5
---

I'm the project director of [Triton NeuroTech](https://tritonneurotech.com) at UCSD this year, and I've been working on decoding the signal from the Meta Neural Band. We read the raw EMG from the band, which is 8 channels at 2048 Hz, and stream it over LSL so everything here runs live.

## Gesture classification

The classifiers are trained on 200 ms windows of EMG after a 20–450 Hz band-pass and a 60 Hz notch. Calibration is a short recording of five gestures, which takes about 80 seconds, and the live prediction then drives a 3D hand.

<figure style="max-width:320px; margin:1.5rem auto;">
  <video controls muted playsinline preload="metadata" poster="{{ '/assets/video/emg-gesture-classifier.jpg' | relative_url }}" style="width:100%; border-radius:8px;">
    <source src="{{ '/assets/video/emg-gesture-classifier.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

## Smart home control

The band controls WiZ smart bulbs directly over local Wi-Fi. A thumb tap turns a bulb on and off, a middle finger hold with a wrist roll dims it, and an index hold with a roll changes the colour.

<figure style="max-width:320px; margin:1.5rem auto;">
  <video controls muted playsinline preload="metadata" poster="{{ '/assets/video/emg-smart-lamp.jpg' | relative_url }}" style="width:100%; border-radius:8px;">
    <source src="{{ '/assets/video/emg-smart-lamp.mp4' | relative_url }}" type="video/mp4">
  </video>
</figure>

## Realtime pose regression

Right now I'm working on a realtime pose regression model. A webcam tracks the hand to get joint angles as labels, and the model regresses those joint angles from the EMG so a 3D hand can follow the real one without the camera. This is still in progress.

## Other Triton NeuroTech projects

The other projects I'm working on this year are on the [Triton NeuroTech website](https://tritonneurotech.com/projects/):

- [sEMG supernumerary robotic arm](https://tritonneurotech.com/projects/semg-third-arm/)
- [EEG workload-adaptive control interface](https://tritonneurotech.com/projects/workload-adaptive-interface/)
- [sEMG soft exosuit for hand rehab](https://tritonneurotech.com/projects/semg-soft-exosuit/)
- [Investigating cheap EEG/EMG systems](https://tritonneurotech.com/projects/brain-or-artifacts/)
- [Bio-plausible learning vs backpropagation](https://tritonneurotech.com/projects/bioplausible-learning-vs-backprop/)
