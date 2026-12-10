### Step-by-Step Procedure

1. Open the **Simulation** tab from the left navigation menu.
2. Observe the default parameters in the **Simulation Controls** panel: growth parameter $r = 3.70$, initial condition $x_0 = 0.50$, and iterations $n = 120$.
3. Adjust the **Growth parameter ($r$)** slider slowly from $0$ to $4$ (or click **Run**) and observe how the trajectory in the **Selected Trajectory ($x_n$ vs Iteration)** plot and the **Iteration values** table changes.
4. Inspect the **Quick experiments** presets to compare key regimes directly:
   - Click **$r = 0.80$ (Stable zero)** to verify decay toward $x^* = 0$.
   - Click **$r = 2.80$ (Stable equilibrium)** to verify convergence to $x^* = (2.80 - 1)/2.80 \approx 0.64286$.
   - Click **$r = 3.20$ (Period 2)** to observe alternating two-state oscillations.
   - Click **$r = 3.50$ (Period 4)** to observe four-state periodic behaviour.
   - Click **$r = 3.90$ (Chaos)** to observe aperiodic, irregular trajectories.
5. Switch between **3D view** and **2D view** in the **Bifurcation Diagram** panel:
   - In **3D view**, drag to rotate and scroll to zoom into the bifurcation cloud and highlighted trajectory.
   - In **2D view**, locate the dashed vertical marker line indicating the current $r$ on the bifurcation diagram.
6. Vary the **Initial condition ($x_0$)** slightly (for example, $0.50$ vs $0.51$) in the chaotic regime ($r = 3.90$) and note how rapidly the trajectories diverge in the graph and **Iteration values** table.
7. Review the **System behaviour** and **Fixed points and stability** cards below the simulator to verify the analytical multiplier $f'(x^*)$ for your chosen $r$.
8. Click **Reset** at any time to restore the default parameters ($r = 3.70$, $x_0 = 0.50$, $n = 120$) and camera view.
