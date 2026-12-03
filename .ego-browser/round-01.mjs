const SPACE_ID = null;
const entry =
  SPACE_ID === null
    ? undefined
    : (await listTaskSpaces()).find((s) => s.id === SPACE_ID);
const task = !entry
  ? await taskSpace("inspect DSH web GUI bottom-left")
  : entry.ownership === "user"
    ? await claimTaskSpace(SPACE_ID)
    : entry.ownership === "agentDelegatedToUser"
      ? await takeOverTaskSpace(SPACE_ID)
      : await taskSpace(SPACE_ID);

const pages = await task.pages();
const page = pages[0] ?? (await task.adopt((await task.tabs())[0].page));
console.log({ taskSpaceId: task.spaceId, page: page.label, tabs: await task.tabs() });

await page.goto("http://127.0.0.1:54426", { timeout: 15000 });
await page.waitForLoadState("load", { timeout: 10000 }).catch(() => {});
await page.waitForTimeout(1500);
const shot = await page.screenshot({ path: "D:/myWorkspace/dataUtils/.ego-browser/gui-full.png" });
console.log({ shot, url: await page.url(), title: await page.title() });
console.log(await page.snapshot({ scope: "full_page" }));
