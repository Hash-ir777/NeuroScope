# NeuroScope

NeuroScope is a playground for learning how a neural network classifies points on a plane. Train a model, watch its decision boundary move, and inspect what individual neurons do for a selected point. The network is implemented from scratch in TypeScript without external machine learning libraries, and training runs entirely in the browser.

## Live Demo

[Try NeuroScope](https://neuro-scope-six.vercel.app)

## Screenshot

![NeuroScope showing a trained XOR model, its decision boundary, loss curve, and neuron inspector](docs/neuroscope.jpg)

## Features

- **Train at your own pace.** Play, pause, or step through one epoch at a time. Adjust the learning rate, start over with new weights, or reset the whole session.
- **Change the model and data.** Choose one to four hidden layers with up to 12 neurons each. Try XOR, concentric circles, Gaussian clusters, or interleaving spirals.
- **Follow the results.** The heatmap shows how the model classifies different parts of the plane. Watch the boundary change during training and switch between loss and accuracy in the history chart.
- **Inspect a prediction.** Pick a data point and select a neuron to see its activation, pre-activation, bias, and incoming weights where applicable. In the network diagram, connection color shows the sign of a weight and line thickness shows its magnitude.

## How It Works

The [training engine](src/engine/mlp.ts) is independent of React so the forward pass and gradients can be tested directly. Implementing them from scratch also gives the interface access to each neuron's weights and intermediate values. The [training hook](src/hooks/useTraining.ts) publishes snapshots for the UI and refreshes the decision boundary less often than the network diagram to avoid redrawing the grid on every training update.

The model is a multilayer perceptron (MLP) with two inputs, the point’s x and y coordinates. In a forward pass, each neuron takes a weighted sum of its inputs, adds a bias, and applies an activation function. The hidden layers can use ReLU, tanh, sigmoid, or linear activation. The output always uses sigmoid to give the probability of class 1.

Backpropagation computes how each weight and bias affects binary cross-entropy loss. Mini-batch stochastic gradient descent shuffles the data each epoch, averages gradients over batches of 12 points, and updates the parameters using the selected learning rate.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS, and Lucide icons. Canvas renders the network and decision boundary, SVG renders the charts, and Vitest runs the engine tests.

## Run Locally

Use Node.js 22.12 or later in the 22.x series, or Node.js 24 or later, with npm and Git.

```bash
git clone https://github.com/Hash-ir777/NeuroScope.git
cd NeuroScope
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Testing

The gradient checks compare backpropagation with central finite differences for every weight and bias in a small test network, once per activation function. The seeded XOR test runs training twice and checks that the results match, that training accuracy is at least 95% after 70 epochs, and that loss falls below a quarter of its starting value.

```bash
npm run test
npm run typecheck
npm run build
```

## Deploy

Run `npm run build` and serve the generated `dist/` directory on a static host. The deployed app trains and renders in the browser, with no API server, credentials, or environment variables required.

## Limitations

- Loss and accuracy are measured on the training data. There is no separate validation split.
- Each dataset contains 240 samples generated from a fixed seed. Reloading the page restores the default session.
- The heatmap uses a 40 × 40 grid and refreshes less often than the network diagram during training. The history chart downsamples older results as the session grows.
