# Running heavy CI on your own Windows PC

The repository is private, so GitHub-hosted jobs run on 2-CPU runners and
count against the account's monthly Actions minutes. The heavy visual
workflows (Visual evaluation, Landscape visual, Forest close-ups) can take
hours of runner time per pull request. A self-hosted runner runs those jobs
on your own computer instead: no minutes are used, the code never leaves
machines you control, and a desktop with more cores finishes them sooner.

The workflow scripts assume Linux, so on Windows the runner lives inside
WSL2 (Windows Subsystem for Linux).

Only the jobs that read the `HEAVY_RUNNER` repository variable move to the
runner. The Test workflow and the Pages deployment stay on GitHub-hosted
runners, so a switched-off PC never blocks a deploy.

## Safety first

- Use a self-hosted runner **only while the repository is private.** On a
  public repository anyone could open a pull request whose code then runs
  on your PC.
- The runner executes whatever a branch in this repository contains,
  including pull requests written by Claude sessions. Give it its own WSL
  distribution so it cannot see your Windows files beyond what WSL exposes.

## 1. Install WSL2 and Ubuntu

In PowerShell **as Administrator**:

```powershell
wsl --install -d Ubuntu-24.04
```

Restart when asked, open "Ubuntu 24.04" from the Start menu, and create a
Linux user name and password.

## 2. Prepare Ubuntu

In the Ubuntu terminal:

```bash
sudo apt update && sudo apt install -y curl git unzip
```

The shared setup action installs Chromium's system libraries with
`npx playwright install --with-deps`, which calls `sudo apt-get`. A runner
cannot answer a password prompt, so let your Linux user use sudo without
one. This is why the runner should have its own WSL distribution:

```bash
echo "$USER ALL=(ALL) NOPASSWD: ALL" | sudo tee /etc/sudoers.d/actions-runner
```

## 3. Register the runner with GitHub

1. On GitHub open the repository, then **Settings → Actions → Runners →
   New self-hosted runner**.
2. Choose **Linux** and **x64**.
3. Copy the **Download** and **Configure** commands that page shows and
   paste them into the Ubuntu terminal. They create `~/actions-runner`,
   download the runner and register it with a one-time token. Accept the
   default name and labels (`self-hosted`, `Linux`, `X64`).

Do not reuse commands from an old page or from this document: the token in
them expires after about an hour.

## 4. Start it

The simplest way is to leave a terminal open:

```bash
cd ~/actions-runner && ./run.sh
```

It prints `Listening for Jobs`. Closing the terminal stops the runner.

If you would rather run it in the background, the runner can install itself
as a service (`sudo ./svc.sh install && sudo ./svc.sh start`). That needs
systemd in WSL: add these lines to `/etc/wsl.conf`, then run
`wsl --shutdown` in PowerShell and reopen Ubuntu.

```ini
[boot]
systemd=true
```

WSL may still shut down when no Ubuntu window is open; if jobs stop being
picked up, go back to `./run.sh` in an open terminal.

Keep Windows from sleeping while jobs run (Settings → System → Power).

## 5. Send the heavy jobs to it

On GitHub: **Settings → Secrets and variables → Actions → Variables → New
repository variable**.

- Name: `HEAVY_RUNNER`
- Value: `self-hosted`

From then on, the heavy visual jobs run on your PC. Delete the variable to
move them back to GitHub-hosted runners.

## 6. Check it works

On GitHub open **Actions → Landscape visual → Run workflow**. While it runs,
the runner terminal shows `Running job: landscape`. In the job log, the
first setup step, **Report runner resources**, prints the CPU count WSL gave
the job (WSL uses all of the PC's cores by default).

## When the PC is off

Jobs sent to the runner wait in the queue until it comes back, and fail
after 24 hours. Because the heavy workflows only run on pull requests that
carry the `visual` label (or when started by hand), nothing else waits on
your PC.
