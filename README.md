# NeuroScope

NeuroScope is an interactive neural network lab for binary classification. Train a multilayer perceptron on synthetic data, watch its decision boundary change, and inspect the weights and activations behind any prediction. Training and visualization run in the browser.

![NeuroScope showing the trained XOR model, network connections, decision boundary, loss curve, and neuron inspector](docs/neuroscope.jpg)

## Explore the lab

- Start with XOR and a `2 → 6 → 6 → 1` network. **Play** trains continuously, **Pause** stops training, and **Step** advances one epoch.
- Switch between XOR, concentric circles, Gaussian clusters, and interleaving spirals. Configure one to four hidden layers with up to twelve neurons each, choose ReLU, Tanh, Sigmoid, or Linear, and adjust the learning rate.
- Select a dataset point on the heatmap or use the sample buttons. Select a network neuron to inspect its activation, pre-activation, bias, and incoming weights for that sample. Curves in the network encode weight sign with color and magnitude with thickness.
- Switch between loss and accuracy in **Training history**. **Reset weights** increments the initialization seed, keeps the configuration and samples, and starts a new history at epoch 0. **Reset session** restores the default settings, seed, sample, and history.

## Run locally

Use Node.js 22.12 or newer. The lockfile pins the npm dependency tree.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. Use `npm install` when updating dependencies. The production build can be previewed locally with `npm run preview`.

## Architecture

| Area | Implementation |
| --- | --- |
| Engine | TypeScript MLP, activation functions, seeded synthetic datasets, mini-batch SGD, and metrics. The engine has no dependency on browser APIs or React. |
| Training | A React hook owns the model in a ref, schedules one epoch per animation frame, and publishes parameter and metric snapshots at a throttled cadence. History is capped and downsampled. |
| Rendering | High-DPI HTML5 Canvas for the network and the cached 40 × 40 probability grid. SVG for the loss and accuracy charts. |
| Interface | React, Tailwind CSS, custom scientific visualization styles, and Lucide icons. Vite builds the static application. Typing and numerical tests use TypeScript and Vitest. |

The MLP is implemented from scratch so the visualization and tests can inspect exactly the same computations. Each parameter, pre-activation, activation, and gradient is available directly.

## The mathematics

During **forward propagation**, each fully connected layer computes `z = W · a + b`, then applies its activation to `z`. The two input values are the sample’s x and y coordinates. The final sigmoid converts the output logit into a class 1 probability, and a threshold of 0.5 yields the predicted label. Binary cross-entropy is evaluated directly from the logit using a stable softplus form.

During **backpropagation**, the sigmoid and binary cross-entropy give an output delta of `p − y` for prediction `p` and label `y`. Each preceding layer multiplies the downstream delta by the transposed weights and the local activation derivative. The weight gradient is the outer product of the layer delta and previous activations. The bias gradient is the layer delta itself.

Each epoch shuffles the dataset using a seeded generator. For every mini-batch of 12, the optimizer averages the gradients and subtracts the result scaled by the learning rate. ReLU hidden layers use He initialization, other hidden activations and the output use Xavier initialization, and all biases start at zero.

The deterministic XOR test uses 240 samples, data seed 42, model seed 17, two Tanh hidden layers of six neurons, and learning rate 0.08. After 70 epochs, it requires at least 95% training accuracy and loss below one quarter of the initial loss. Central finite differences check every parameter for each activation with a perturbation of `1e-5` and absolute tolerance of `1e-7`.

## Verify

```bash
npm run test
npm run typecheck
npm run build
```

The tests cover forward dimensions, a hand-calculated prediction, activation derivatives, numerical gradients, weight and bias updates, model snapshots, numerical stability, dataset reproducibility, and deterministic XOR convergence. Browser smoke checks exercise the controls, canvases, charts, inspector, and a 390 px layout.

## Deploy

Import the GitHub repository into [Vercel](https://vercel.com/docs/frameworks/frontend/vite) using its Vite preset, or into [Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/vite/) using its Vite detection. Use `npm run build` as the build command and `dist` as the output or publish directory. Set a supported Node.js version and grant the chosen host access to the private repository. The app requires no runtime environment variables or server.

## Limitations

- All displayed metrics use the training dataset. The lab does not provide a separate validation split.
- Each dataset has 240 fixed, seeded samples. Sessions are held in memory and a page reload restores the defaults.
- The heatmap is sampled at 40 × 40 and refreshes less often than the network during training. History is progressively downsampled for long sessions.
