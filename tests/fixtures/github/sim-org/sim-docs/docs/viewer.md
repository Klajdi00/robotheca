# Test fixture: a simulator's viewer page

This file is test data for Robotheca's simulation commands. It is not any
project's real documentation.

## Open a model

Start the viewer with your model file:

```sh
sim-viewer --model=/path/to/your/model.xml
```

## Train on your own account

    sim-train --dataset=your-name/your-dataset \
      --job.target=small

Or, in one line, run `sim-check --model=/path/to/your/model.xml` first.
