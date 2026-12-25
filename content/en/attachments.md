Press `L` while holding a gun to customize it: `RMB` changes the slot, `Wheel` changes the part, and `L` closes it again. Parts that have been redesigned show their old and new looks side by side.

## suppressor
Only 30% of the sound is left, and there is no muzzle flash. You are not silent, though. People nearby still react, just within 65% of the usual range.
### What changes
- **How far it carries**: the [[weapons/ak]] drops from 90 meters to 58.5, the [[weapons/pistol]] from 60 to 39.
- **How scared people get**: quieter shots add less fear. At 25 meters, one shot from an AK puts people on alert. With a suppressor it does not.
- **Muzzle climb**: 10% less, thanks to the extra weight up front.
- **The bullet**: 3% faster, with about 6% more energy.
- **The cost**: aiming takes 0.03 seconds longer.
### When it does not help
- A bullet passing within 1.5 meters of someone's head always scares them, however quiet the gun was.
- Someone falls down right in front of them.
- Shooting from behind a wall counts the same distance. It is no quieter.
### Guns that cannot take one
- Revolvers leak at the cylinder, and the sawed-off has no thread.
- The [[weapons/vss]] has one built in, and it beats every gun with a suppressor: people only notice within about 4 meters.
- It has looked the same since 0.1.0.

## comp
Sends the gas up and to the sides to hold the muzzle down. You notice it most when holding the trigger on an automatic.
### What changes
- **Muzzle climb**: 32% less.
- **Side to side**: 40% less.
- **Spread growth**: each shot adds 20% less.
- **The cost**: 10% louder.
### Compensator or suppressor
They share the same slot, so pick one.

| | Suppressor | Compensator |
|---|---|---|
| Muzzle climb | 10% less | 32% less |
| Side to side | Same | 40% less |
| Sound | 30% left | 10% more |
| Aiming | 0.03 s slower | Same |

Sneaking in calls for the suppressor. If they already know you are there, take the compensator.
- Single shots hardly show the difference. Holding the trigger does.
- It has looked the same since 0.1.0.

## choke
Shotguns only. Pellets spread at 55% of the normal angle, so you can stand further back.
### What changes
- You get the same pattern size from about 1.8 times the distance.
- More pellets land, so it feels stronger. Each pellet is exactly as strong as before.
- Up close it works against you. The pellets share one hole, and if your aim is off, all of them miss.
### Which shells it suits
| Shell | Any use? |
|---|---|
| [[attachments/12ga]] | The most |
| [[attachments/20ga]] | Yes, it spreads wider to begin with |
| [[attachments/dragon]] | Yes, but it still only flies 45 meters |
| [[attachments/bean]] | No, it fires a single bag |

## bayonet
Only for the [[weapons/musket]]. A musket takes ten seconds to load, and this is what keeps you alive in the meantime.
- With no ball loaded, `LMB` stabs.
- With the bayonet on, `LMB` no longer starts a reload. Press `R` instead.

## reddot
An open red dot. Your eye does not need to be centered: the bullet goes where the dot is. It is the lightest optic and barely slows you down.

### How it used to look
Early optics were put together from simple shapes in code. The old red dot was a narrow frame standing on a block. The current model arrived in 0.1.5.

![0.1.0](attachments/reddot-old.webp)
![Now](attachments/reddot.webp)

## holo
A bigger window than the red dot, with a ring and a dot. Quick to pick up targets at close range.

### How it used to look
The first one was a big box and a small box.

![0.1.0](attachments/holo-old.webp)
![Now](attachments/holo.webp)

0.1.5 brought a new model, but it was mounted backwards, with the round battery housing facing the shooter. It stayed that way for several versions until 0.3.1 turned it around.

![0.1.5: the holographic sight on backwards](attachments/holo-015.webp)

## prism
Zoom between 2x and 4x with the `Wheel` while aiming. The most accurate optic, and the heaviest, so the gun comes up a little slower.

### How it used to look
It used to be called the "3x prism". The zoom was fixed, and it was a plain straight tube with a dark red fiber strip on top. In 0.1.5 it became the adjustable 4x scope.

![0.1.0](attachments/prism-old.webp)
![Now](attachments/prism.webp)

This is the 0.1.0 gunsmith menu. The AK is wearing that 3x prism, a straight tube on top of the receiver, as thick at the front as at the back.

Look further down and you can also see the [[attachments/drum]] mounted the wrong way. Its round face points left and right, a full 90 degrees off. It stayed like that until 0.1.5.

The menu only had three slots back then: muzzle, optic and magazine. Lights, launchers and ammo types came later.

![0.1.0: 3x prism and drum magazine](history/0.1.0-gunsmith.webp)

## light
A flashlight on the gun. Press `I` to switch it. Very useful at night and indoors, but enemies can see your light too.
- Added in 0.1.3.

## laser
Tap `I` to switch it, hold `I` to change color: red, green or blue. It shows where the gun is pointing without aiming, which is best for hip fire.
- Shares a slot with the weapon light, so you pick one.
- Added in 0.1.5.

## gl
A single-shot grenade launcher under the handguard. `K` switches between rifle and launcher, `R` loads it, and holding `K` in launcher mode changes the ammo.
- A grenade arms after roughly 6 to 9 m of flight. Any closer and it does not explode, it just hits like something heavy.
- Added in 0.1.5. Smoke, tear gas and poison gas rounds came in 0.2.1.

## ext
How many extra rounds you get depends on the gun, as listed in the table. Reloading and aiming are slightly slower.
- On the shotgun, "extended" means a longer tube under the barrel.

## drum
The most ammo you can carry in one magazine, and the heaviest. 75 rounds on the AK and AR, 35 on the [[weapons/aa12]].
- Changing the drum on the AA-12 takes twice as long as its normal magazine.

![The 35-round AA-12 drum](attachments/drum-aa12.webp)

### How it used to look
The round face of the old drum pointed left and right, and still did in 0.1.5. It was later turned 90 degrees, and now faces front and back.

![0.1.0](attachments/drum-old.webp)
![Now](attachments/drum.webp)

## fmj
The ammo every rifle and pistol starts with. No special strengths, no drawbacks.

## ap
Black tip, with a red band on the case. 70% more penetration, so vests and cover do much less, and it breaks through bone more easily.
- Added in 0.1.2.

## pepper
Plastic balls full of pepper powder. They hurt, sting the eyes, knock people down and can make them drop their weapon. Use it to take people alive.
- Slow, with a visible drop. It is gone after 70 m.
- No casing and no muzzle flash.
- Added in 0.1.2.

## 12ga
What shotguns start with. Nine heavy pellets, brutal up close.

## 20ga
Twenty small pellets. Wider and shallower, with less kick.
- Added in 0.1.2.

## bean
A small cloth bag. It knocks people down, stuns them and can knock a weapon away, but it rarely kills. It still breaks glass and windows.
- Added in 0.1.2.

## dragon
A cloud of burning magnesium and a tongue of flame from the muzzle. Whatever it hits catches fire.
- Only flies 45 m and spreads very wide, so get close.
- Added in 0.1.2.
