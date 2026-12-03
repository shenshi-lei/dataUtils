const task = await taskSpace(64);
await task.finish({ keep: [] });
console.log({ finished: true });
