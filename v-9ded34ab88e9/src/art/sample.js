// Engine test shapes (also a style example for the art files).
export const models = {
  sample_block(b) {
    b.push().t(0, 0.4, 0).box(0.8, 0.8, 0.8, 0xf4a259, 0.08).pop();
    b.push().t(0, 1.05, 0).sphere(0.32, 0x8cc63f, 12, 8).pop();
    b.push().t(0.6, 0.3, 0.2).ico(0.3, 0x5fae3e, 1, { wobble: 0.15 }).pop();
  },
};

export const rigs = {
  sample_dude: {
    parts: {
      body: { pivot: [0, 0.45, 0], build: b => b.push().t(0, 0.2, 0).capsule(0.2, 0.15, 0x4fa3d9).pop() },
      head: { parent: 'body', pivot: [0, 0.48, 0], build: b => b.push().t(0, 0.2, 0).sphere(0.24, 0xffd7b0, 14, 10).pop() },
      armL: { parent: 'body', pivot: [-0.22, 0.32, 0], build: b => b.push().t(0, -0.13, 0).capsule(0.06, 0.15, 0x4fa3d9, 8).pop() },
      armR: { parent: 'body', pivot: [0.22, 0.32, 0], build: b => b.push().t(0, -0.13, 0).capsule(0.06, 0.15, 0x4fa3d9, 8).pop() },
      legL: { parent: 'body', pivot: [-0.09, 0.02, 0], build: b => b.push().t(0, -0.2, 0).capsule(0.07, 0.2, 0x5b4a3a, 8).pop() },
      legR: { parent: 'body', pivot: [0.09, 0.02, 0], build: b => b.push().t(0, -0.2, 0).capsule(0.07, 0.2, 0x5b4a3a, 8).pop() },
    },
  },
};
