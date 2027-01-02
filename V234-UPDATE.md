# DHAKA CITY RIDER — V234 MECHANIC ANIMATION FIX

Cumulative source patch including V216–V233; preserves app ID, user progress and prior updates. Extract into the existing repository root and replace matching files, keeping all folders and unchanged source files. Deploy only this latest patch.

## Correction
The repair character faces local -Z. The old code used a reversed fixed world-axis rotation and negative shoulder pitch, so the mechanic looked away while reaching backward. The new stance is derived from actual parked vehicle heading, dimensions and curb side (including reversed parking, curved roads and all four vehicle tiers). The mechanic faces the vehicle's approximate side-panel plane, arms reach forward using articulated shoulder and elbow geometry, one hand braces while the other repeats a small work motion, and the head tilts down toward the working hand. Repair timing, charges, condition, cancellation, controls and the V233 steering/difficulty systems are unchanged.

## Checks
638/638 automated tests passed, including actual Three.js transforms for both curbs, multiple road bends and parked headings, all four vehicle tiers, head direction relative to the working hand, hand reach near the vehicle side plane, and existing repair settlement/cancellation integration. Production build and offline assets passed. Actual phone rendering was not tested here; the repair placement uses the vehicle's nominal body width, not a per-model surface raycast. Confirm the final visual pose on the deployed phone.
