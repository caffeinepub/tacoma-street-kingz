import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useActor } from "../hooks/useActor";

const DEFAULT_MISSIONS = [
  // --- CONTENT ---
  {
    title: "Rolling Shot Post",
    desc: "Post a rolling shot to your Street Kings page",
    points: 50,
    category: "Content",
  },
  {
    title: "Exhaust Rev Clip",
    desc: "Record a clean exhaust rev clip and post it",
    points: 50,
    category: "Content",
  },
  {
    title: "POV Cruise Video",
    desc: "Post a POV cruise video from the driver seat",
    points: 50,
    category: "Content",
  },
  {
    title: "Wash Before/After",
    desc: "Before/after car wash post — show the glow-up",
    points: 50,
    category: "Content",
  },
  {
    title: "Sleeper Reveal",
    desc: 'Find and post a "sleeper build" in the wild',
    points: 75,
    category: "Content",
  },
  {
    title: "Midnight Food Run",
    desc: "Post your midnight food run — car and all",
    points: 50,
    category: "Content",
  },
  {
    title: "Before/After Exhaust",
    desc: "Record before/after exhaust sound and post the difference",
    points: 50,
    category: "Content",
  },
  {
    title: "Sleeper Build Post",
    desc: "Post your sleeper look build — keep it lowkey",
    points: 50,
    category: "Content",
  },
  {
    title: "Cinematic Drive-By",
    desc: "Post a cinematic drive-by clip of your whip",
    points: 50,
    category: "Content",
  },
  {
    title: "Mods List Drop",
    desc: "Post your full mods list — let the streets know",
    points: 50,
    category: "Content",
  },
  {
    title: "Interior Setup",
    desc: "Post your interior setup — cockpit vibes only",
    points: 50,
    category: "Content",
  },
  {
    title: "Trunk Setup Post",
    desc: "Post your trunk setup — speakers, clean, whatever",
    points: 50,
    category: "Content",
  },
  {
    title: "Cold Start Video",
    desc: "Record and post a cold start video",
    points: 50,
    category: "Content",
  },
  {
    title: "Warm Idle Drop",
    desc: "Record a warm idle video at operating temp",
    points: 50,
    category: "Content",
  },
  {
    title: "Mileage Milestone",
    desc: "Post a mileage milestone — hit a number and flex it",
    points: 50,
    category: "Content",
  },
  {
    title: "Car Story",
    desc: "Tell your car story — where it started, where it's at",
    points: 75,
    category: "Content",
  },
  {
    title: "Build Story",
    desc: "Drop your full build story for the crew",
    points: 75,
    category: "Content",
  },
  {
    title: "Slow-Mo Clip",
    desc: "Post a slow-mo clip of your ride",
    points: 50,
    category: "Content",
  },
  {
    title: "Rain POV",
    desc: "Record and post a rain POV drive",
    points: 50,
    category: "Content",
  },
  {
    title: "Passenger Reaction",
    desc: "Record a passenger reaction clip — first ride in your build",
    points: 50,
    category: "Content",
  },
  {
    title: "Fuel Economy Day",
    desc: "Track your fuel economy for a full day and post results",
    points: 50,
    category: "Content",
  },
  {
    title: "Dirty to Clean",
    desc: "Post the dirty-to-clean transformation of your build",
    points: 50,
    category: "Content",
  },
  {
    title: "Wheel Fitment Post",
    desc: "Post your wheel fitment — stance check",
    points: 50,
    category: "Content",
  },
  {
    title: "MPG Post",
    desc: "Track and post your MPG for the day",
    points: 50,
    category: "Content",
  },
  {
    title: "Walkaround Video",
    desc: "Film a full walkaround video of your build",
    points: 50,
    category: "Content",
  },
  {
    title: "Daily Vlog",
    desc: "Drop a daily vlog from behind the wheel",
    points: 75,
    category: "Content",
  },
  {
    title: "Sound Clips",
    desc: "Post your best sound clips — exhaust, startup, idle",
    points: 50,
    category: "Content",
  },
  {
    title: "Garage POV",
    desc: "Film a garage POV — show the setup",
    points: 50,
    category: "Content",
  },
  {
    title: "Wash Timelapse",
    desc: "Film a wash timelapse and post it",
    points: 75,
    category: "Content",
  },
  {
    title: "Sunset Timelapse",
    desc: "Capture a sunset timelapse with your car in frame",
    points: 75,
    category: "Content",
  },
  {
    title: "Rolling Video",
    desc: "Post a clean rolling video from any location",
    points: 50,
    category: "Content",
  },
  {
    title: "Startup POV",
    desc: "Film a startup POV from inside the car",
    points: 50,
    category: "Content",
  },
  {
    title: "Dash POV",
    desc: "Record a dash POV drive clip",
    points: 50,
    category: "Content",
  },
  {
    title: "Group Recap",
    desc: "Post a group session recap — photos, clips, all of it",
    points: 50,
    category: "Content",
  },
  {
    title: "Full Drive Recording",
    desc: "Record and post a full drive — start to finish",
    points: 50,
    category: "Content",
  },
  {
    title: "Reaction Video",
    desc: "Film a reaction video to a build, mod, or clip",
    points: 50,
    category: "Content",
  },
  {
    title: "Car Comparison",
    desc: "Post a car comparison — your build vs another",
    points: 50,
    category: "Content",
  },
  {
    title: "Multi-Angle Roll",
    desc: "Post a multi-angle rolling clip of your car",
    points: 50,
    category: "Content",
  },
  {
    title: "Dream Build Post",
    desc: "Post your dream build — what you're working toward",
    points: 50,
    category: "Content",
  },
  {
    title: "Future Mods List",
    desc: "Drop your future mods list — what's next",
    points: 50,
    category: "Content",
  },
  {
    title: "Maintenance Post",
    desc: "Post what maintenance you just did — oil, brakes, anything",
    points: 50,
    category: "Content",
  },
  {
    title: "Specs Sheet",
    desc: "Drop your full specs sheet for the crew",
    points: 50,
    category: "Content",
  },
  {
    title: "Weekly Mileage",
    desc: "Post your weekly mileage recap",
    points: 50,
    category: "Content",
  },
  {
    title: "Cold vs Warm Start",
    desc: "Record cold vs warm start comparison and post it",
    points: 50,
    category: "Content",
  },
  {
    title: "Acceleration Feel",
    desc: "Post a clip showing your acceleration feel — raw and smooth",
    points: 50,
    category: "Content",
  },
  {
    title: "Full Review Summary",
    desc: "Post a full review summary of your build",
    points: 75,
    category: "Content",
  },

  // --- PHOTO ---
  {
    title: "Night Lights Shoot",
    desc: "Night photo shoot under lights — make the car glow",
    points: 75,
    category: "Photo",
  },
  {
    title: "Sunrise Shot",
    desc: "Capture sunrise with your car — golden hour flex",
    points: 75,
    category: "Photo",
  },
  {
    title: "Scenic Cruise Photo",
    desc: "Pull over and capture a scenic cruise photo",
    points: 75,
    category: "Photo",
  },
  {
    title: "Garage Shoot",
    desc: "Do a full photo shoot in the garage",
    points: 75,
    category: "Photo",
  },
  {
    title: "Parking Garage Shoot",
    desc: "Hit a parking garage for a late-night shoot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rooftop Tacoma Mall",
    desc: "Get a rooftop shot at Tacoma Mall — city in the back",
    points: 75,
    category: "Photo",
  },
  {
    title: "Ruston Night Shot",
    desc: "Night photo at Ruston Way Waterfront — water reflections",
    points: 75,
    category: "Photo",
  },
  {
    title: "Point Defiance Sunset",
    desc: "Sunset photo at Point Defiance Park",
    points: 75,
    category: "Photo",
  },
  {
    title: "Gas Station Rollers",
    desc: "Get gas station roller shots — classic move",
    points: 75,
    category: "Photo",
  },
  {
    title: "Light Shots",
    desc: "Capture light shots — streaks, neon, whatever hits",
    points: 75,
    category: "Photo",
  },
  {
    title: "Engine Bay Shot",
    desc: "Pop the hood and post a clean engine bay shot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Wheel Close-Up",
    desc: "Get a tight wheel close-up — show the fitment",
    points: 75,
    category: "Photo",
  },
  {
    title: "South Hill Mall Shot",
    desc: "South Hill Mall revisit — get a fresh shot there",
    points: 75,
    category: "Photo",
  },
  {
    title: "Spanaway Lake Sunset",
    desc: "Catch the sunset at Spanaway Lake with your car",
    points: 75,
    category: "Photo",
  },
  {
    title: "Reflection Shot",
    desc: "Capture a reflection shot — puddle, glass, chrome",
    points: 75,
    category: "Photo",
  },
  {
    title: "Lighting Sequence",
    desc: "Shoot a lighting sequence — headlights, underglow, all of it",
    points: 75,
    category: "Photo",
  },
  {
    title: "Exhaust Vapor Shot",
    desc: "Catch the exhaust vapor on a cold morning — fire shot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Front Angle Shot",
    desc: "Post a clean front angle shot of your build",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rear Angle Shot",
    desc: "Post a clean rear angle shot of your build",
    points: 75,
    category: "Photo",
  },
  {
    title: "Dawn Photo",
    desc: "Wake up before sunrise — get a dawn photo with your car",
    points: 75,
    category: "Photo",
  },
  {
    title: "Golden Hour Roller",
    desc: "Get a golden hour roller shot — timing is everything",
    points: 75,
    category: "Photo",
  },
  {
    title: "Bridge Shot",
    desc: "Find a bridge and get a cinematic shot from or on it",
    points: 75,
    category: "Photo",
  },
  {
    title: "Industrial Shoot",
    desc: "Find an industrial spot and do a shoot — raw aesthetic",
    points: 75,
    category: "Photo",
  },
  {
    title: "Neon Photo",
    desc: "Find neon lighting and shoot your car in it",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rain Reflection",
    desc: "Catch your car reflecting in rain puddles — post it",
    points: 75,
    category: "Photo",
  },
  {
    title: "Fog Shot",
    desc: "Get out in the fog and capture that moody shot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Detail Shots",
    desc: "Post close-up detail shots of your build",
    points: 75,
    category: "Photo",
  },

  // --- LOCATION ---
  {
    title: "Taco Bell Check-In",
    desc: "Check in at Taco Bell — late night run counts",
    points: 25,
    category: "Location",
  },
  {
    title: "South Hill Mall",
    desc: "Park and get a photo at South Hill Mall",
    points: 25,
    category: "Location",
  },
  {
    title: "Ruston Way Post",
    desc: "Cruise and post from Ruston Way Waterfront",
    points: 25,
    category: "Location",
  },
  {
    title: "Spanaway Lake Stop",
    desc: "Stop at Spanaway Lake Park — check in and post",
    points: 25,
    category: "Location",
  },
  {
    title: "Gas Station Night Stop",
    desc: "Late-night gas station stop — post the vibes",
    points: 25,
    category: "Location",
  },
  {
    title: "Point Defiance Check-In",
    desc: "Check in at Point Defiance Park",
    points: 25,
    category: "Location",
  },
  {
    title: "Coffee Car Pic",
    desc: "Coffee stop and car pic — post the combo",
    points: 25,
    category: "Location",
  },
  {
    title: "Grocery Lot Meetup",
    desc: "Grocery store parking lot meetup pic — classic spot",
    points: 25,
    category: "Location",
  },
  {
    title: "Chick-fil-A Check-In",
    desc: "Check in at Chick-fil-A — you know why",
    points: 25,
    category: "Location",
  },
  {
    title: "McDonald's Check-In",
    desc: "Check in at McDonald's — midnight run",
    points: 25,
    category: "Location",
  },
  {
    title: "LeMay Car Museum",
    desc: "Visit LeMay – America's Car Museum and post a shot",
    points: 200,
    category: "Location",
  },
  {
    title: "Walmart Check-In",
    desc: "Check in at Walmart Supercenter — you know the spot",
    points: 25,
    category: "Location",
  },
  {
    title: "Jack in the Box Stop",
    desc: "Stop at Jack in the Box — post the run",
    points: 25,
    category: "Location",
  },
  {
    title: "Starbucks Run",
    desc: "Starbucks run with the car — post it",
    points: 25,
    category: "Location",
  },
  {
    title: "Spanaway Car Wash",
    desc: "Hit the Spanaway car wash — post the clean",
    points: 25,
    category: "Location",
  },
  {
    title: "Safeway Check-In",
    desc: "Check in at Safeway — low-key spot",
    points: 25,
    category: "Location",
  },
  {
    title: "Pioneer Park Stop",
    desc: "Stop at Pioneer Park and post the visit",
    points: 25,
    category: "Location",
  },
  {
    title: "Fred Meyer Check-In",
    desc: "Check in at Fred Meyer — post the car in the lot",
    points: 25,
    category: "Location",
  },
  {
    title: "Target Check-In",
    desc: "Check in at Target — pull up and post",
    points: 25,
    category: "Location",
  },
  {
    title: "Costco Check-In",
    desc: "Check in at Costco Wholesale — big lot energy",
    points: 25,
    category: "Location",
  },
  {
    title: "Wapato Park Stop",
    desc: "Stop at Wapato Park and post the visit",
    points: 25,
    category: "Location",
  },
  {
    title: "Titlow Park Stop",
    desc: "Stop at Titlow Park — waterfront vibes",
    points: 25,
    category: "Location",
  },
  {
    title: "7-Eleven Check-In",
    desc: "Check in at 7-Eleven — South Hill spot",
    points: 25,
    category: "Location",
  },
  {
    title: "Subway Stop",
    desc: "Subway stop — post the car outside",
    points: 25,
    category: "Location",
  },
  {
    title: "Wendy's Stop",
    desc: "Wendy's stop — post the late-night run",
    points: 25,
    category: "Location",
  },
  {
    title: "Domino's Stop",
    desc: "Domino's Pizza stop — post the car and the order",
    points: 25,
    category: "Location",
  },
  {
    title: "Random Park Visit",
    desc: "Find a random park, check in, and post the spot",
    points: 25,
    category: "Location",
  },

  // --- CAR CARE ---
  {
    title: "Full Exterior Wash",
    desc: "Full exterior wash — make it spotless and post the result",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Interior Detail",
    desc: "Interior detail — vacuum, wipe down, make it fresh",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Engine Bay Clean",
    desc: "Clean engine bay — degrease and detail, post the before/after",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Cosmetic Mod Install",
    desc: "Install any cosmetic mod and post the install",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Tire Upgrade",
    desc: "Tire upgrade milestone — post the new rubber",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Decals Drop",
    desc: "Add decals or stickers — post the new look",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Weight Reduction",
    desc: "Weight reduction challenge — remove weight and document it",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Tire Wear Check",
    desc: "Check tire wear and post your findings",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Brake Review",
    desc: "Review your brakes — condition, feel, and post it",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Suspension Review",
    desc: "Review your suspension — drop a post about the setup",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Cabin Noise Test",
    desc: "Test cabin noise and post your results",
    points: 75,
    category: "Car Care",
  },
  {
    title: "Headlight Test",
    desc: "Test your headlights and post the output",
    points: 75,
    category: "Car Care",
  },

  // --- DRIVE ---
  {
    title: "3 Gas Stations Run",
    desc: "Hit 3 different gas stations in one run — post the route",
    points: 100,
    category: "Drive",
  },
  {
    title: "Tacoma to Puyallup",
    desc: "Full cruise from Tacoma to Puyallup — post the run",
    points: 200,
    category: "Drive",
  },
  {
    title: "Spanaway to Graham",
    desc: "Drive Spanaway to Graham and post the route",
    points: 200,
    category: "Drive",
  },
  {
    title: "Sunrise Cruise",
    desc: "Sunrise cruise through South Hill — early morning mission",
    points: 100,
    category: "Drive",
  },
  {
    title: "Rain Drive Challenge",
    desc: "Take on the rain drive challenge — wet streets, clean run",
    points: 100,
    category: "Drive",
  },
  {
    title: "No GPS Navigation",
    desc: "Full cruise with no GPS navigation — know your streets",
    points: 200,
    category: "Drive",
  },
  {
    title: "Full Loop Run",
    desc: "Full loop: Tacoma–Puyallup–Graham–Spanaway — document it",
    points: 200,
    category: "Drive",
  },
  {
    title: "30-Min Smooth Drive",
    desc: "30-minute smooth drive — no hard braking, no hard gas",
    points: 100,
    category: "Drive",
  },
  {
    title: "Graham Drive Back",
    desc: "Drive to Graham and back — post the run",
    points: 100,
    category: "Drive",
  },
  {
    title: "Full Tank Challenge",
    desc: "Fill up and document a full tank challenge drive",
    points: 200,
    category: "Drive",
  },
  {
    title: "Smooth Cruise",
    desc: "Post a smooth cruise — controlled and clean",
    points: 100,
    category: "Drive",
  },
  {
    title: "Constant Speed Run",
    desc: "Hold constant speed for a stretch — post the drive",
    points: 100,
    category: "Drive",
  },
  {
    title: "Puyallup Loop",
    desc: "Complete the Puyallup loop and post it",
    points: 100,
    category: "Drive",
  },
  {
    title: "Early Morning Cruise",
    desc: "Early morning cruise — empty streets, full send",
    points: 100,
    category: "Drive",
  },
  {
    title: "3 Neighborhood Drive",
    desc: "Hit 3 different neighborhoods in one drive",
    points: 100,
    category: "Drive",
  },
  {
    title: "Clean Cruise",
    desc: "Post a clean cruise — smooth, controlled, no drama",
    points: 100,
    category: "Drive",
  },
  {
    title: "Downtown Tacoma Cruise",
    desc: "Cruise through Downtown Tacoma and post the run",
    points: 100,
    category: "Drive",
  },
  {
    title: "Multi-Stop Run",
    desc: "Hit multiple stops in one run — document the whole thing",
    points: 100,
    category: "Drive",
  },
  {
    title: "Silent Cruise",
    desc: "No music, windows up — silent cruise and post the drive",
    points: 100,
    category: "Drive",
  },
  {
    title: "Route Follow",
    desc: "Follow a preset route and post completion",
    points: 100,
    category: "Drive",
  },
  {
    title: "Full Day Drive Log",
    desc: "Log a full day of driving — miles, routes, and post it",
    points: 100,
    category: "Drive",
  },
  {
    title: "No Music Drive",
    desc: "Drive the whole session with no music — pure car sounds",
    points: 100,
    category: "Drive",
  },
  {
    title: "Ambient Drive",
    desc: "Record an ambient drive — windows down, natural sounds",
    points: 100,
    category: "Drive",
  },
  {
    title: "Rain Drive",
    desc: "Take a full rain drive and post the experience",
    points: 100,
    category: "Drive",
  },
  {
    title: "No Shutdown Cruise",
    desc: "No shutdowns, no drama — clean cruise from start to finish",
    points: 100,
    category: "Drive",
  },
  {
    title: "Tacoma Night Drive",
    desc: "Cruise Tacoma at night and post the run",
    points: 200,
    category: "Drive",
  },
  {
    title: "Puyallup Sunset Drive",
    desc: "Drive Puyallup at sunset — post the golden hour run",
    points: 200,
    category: "Drive",
  },
  {
    title: "Spanaway Night Cruise",
    desc: "Spanaway night cruise — lights up, post the vibes",
    points: 100,
    category: "Drive",
  },
  {
    title: "Graham Morning Drive",
    desc: "Early morning drive through Graham — post the quiet roads",
    points: 100,
    category: "Drive",
  },
  {
    title: "Double Loop",
    desc: "Complete a double loop run and post the route",
    points: 200,
    category: "Drive",
  },
  {
    title: "3 Scenic Stops",
    desc: "Hit 3 scenic stops in one drive — post all three",
    points: 200,
    category: "Drive",
  },
  {
    title: "Headlight Cruise",
    desc: "Post a late night headlight cruise",
    points: 200,
    category: "Drive",
  },
  {
    title: "Fog Cruise",
    desc: "Get out in the fog and cruise — post the atmosphere",
    points: 200,
    category: "Drive",
  },
  {
    title: "3-City Trip",
    desc: "Hit 3 cities in one run — Tacoma, Puyallup, Graham or similar",
    points: 200,
    category: "Drive",
  },

  // --- SKILL ---
  {
    title: "5 Roundabouts Clean",
    desc: "Hit 5 roundabouts cleanly in one run — smooth all the way through",
    points: 125,
    category: "Skill",
  },
  {
    title: "No Hard Braking",
    desc: "Full drive with no hard braking — feather those brakes",
    points: 125,
    category: "Skill",
  },
  {
    title: "Perfect Launch",
    desc: "Nail a perfect straight launch — clean and controlled",
    points: 125,
    category: "Skill",
  },
  {
    title: "Reaction Time Start",
    desc: "Test your reaction time start — post the result",
    points: 125,
    category: "Skill",
  },
  {
    title: "Cone Slalom",
    desc: "Set up cones and run a slalom — post the clip",
    points: 125,
    category: "Skill",
  },
  {
    title: "Reverse Parking",
    desc: "Reverse park perfectly in a tight spot — one shot",
    points: 125,
    category: "Skill",
  },
  {
    title: "Parallel Park Clean",
    desc: "Parallel park clean — nail it first try and post it",
    points: 125,
    category: "Skill",
  },
  {
    title: "Smooth Braking Test",
    desc: "Smooth braking test — full stop with no drama",
    points: 125,
    category: "Skill",
  },
  {
    title: "Controlled Acceleration",
    desc: "Post a controlled acceleration — smooth, no wheelspin",
    points: 125,
    category: "Skill",
  },
  {
    title: "Traction Control Compare",
    desc: "Traction control on vs off — document the comparison",
    points: 125,
    category: "Skill",
  },
  {
    title: "Tight U-Turn",
    desc: "Execute a tight U-turn in a narrow space — post the clip",
    points: 125,
    category: "Skill",
  },
  {
    title: "Clean Run",
    desc: "Complete a clean run — no mistakes, no drama",
    points: 125,
    category: "Skill",
  },
  {
    title: "Hill Start",
    desc: "Perfect hill start — no rollback, post the clip",
    points: 125,
    category: "Skill",
  },
  {
    title: "Brake Consistency",
    desc: "Brake consistency test — same stop distance every time",
    points: 125,
    category: "Skill",
  },
  {
    title: "Smooth Acceleration",
    desc: "Smooth acceleration from a dead stop — no drama",
    points: 125,
    category: "Skill",
  },
  {
    title: "Stop Sign Challenge",
    desc: "Smooth stop at every stop sign in a run — no rolling",
    points: 125,
    category: "Skill",
  },
  {
    title: "Light Control Drive",
    desc: "Full drive hitting every light perfectly — time it right",
    points: 125,
    category: "Skill",
  },
  {
    title: "Lane Smoothness",
    desc: "Stay centered in your lane the whole drive — post proof",
    points: 125,
    category: "Skill",
  },
  {
    title: "Tandem Park",
    desc: "Tandem park next to another build — post the duo",
    points: 125,
    category: "Skill",
  },
  {
    title: "Timed Slalom",
    desc: "Timed cone slalom — post your best run",
    points: 125,
    category: "Skill",
  },
  {
    title: "Slow Reverse Challenge",
    desc: "Slow reverse challenge — back it in with precision",
    points: 125,
    category: "Skill",
  },
  {
    title: "Parking Competition",
    desc: "Enter or host a parking competition — post the results",
    points: 125,
    category: "Skill",
  },
  {
    title: "Reaction Start",
    desc: "Reaction start challenge — go on the signal",
    points: 125,
    category: "Skill",
  },
  {
    title: "Brake Contest",
    desc: "Brake contest — who stops shortest, cleanest",
    points: 125,
    category: "Skill",
  },
  {
    title: "Tight Turn Cones",
    desc: "Tight turn cones drill — post the best run",
    points: 125,
    category: "Skill",
  },
  {
    title: "Consistency Run",
    desc: "Consistency run — same speed, same line, every time",
    points: 125,
    category: "Skill",
  },
  {
    title: "Steering Smoothness",
    desc: "Steering smoothness run — no jerky inputs, post it",
    points: 125,
    category: "Skill",
  },
  {
    title: "Clean Line",
    desc: "Hit a clean line through turns — post the run",
    points: 125,
    category: "Skill",
  },
  {
    title: "Judged Parking",
    desc: "Get your park judged by the crew — post the score",
    points: 125,
    category: "Skill",
  },
  {
    title: "Turning Radius Test",
    desc: "Test your turning radius and post the results",
    points: 125,
    category: "Skill",
  },

  // --- SOCIAL ---
  {
    title: "3+ Car Group Photo",
    desc: "Take a group photo with 3 or more cars — no solo shots",
    points: 75,
    category: "Social",
  },
  {
    title: "Tag 2 Builds",
    desc: "Tag 2 other builds in your post — show love",
    points: 75,
    category: "Social",
  },
  {
    title: "25+ Reactions",
    desc: "Get 25 or more reactions on a single post",
    points: 75,
    category: "Social",
  },
  {
    title: "Two-Car Roller",
    desc: "Get a two-car roller shot — coordinate and post",
    points: 75,
    category: "Social",
  },
  {
    title: "Three-Car Lineup",
    desc: "Three-car lineup shot — post the formation",
    points: 75,
    category: "Social",
  },
  {
    title: "Photo Battle",
    desc: "Photo battle with another player — post your best shot",
    points: 75,
    category: "Social",
  },
  {
    title: "Group Cruise",
    desc: "Group cruise — organize it, roll out, post the recap",
    points: 150,
    category: "Social",
  },
  {
    title: "Trade Cars",
    desc: "Trade cars with another player for a drive — post the experience",
    points: 75,
    category: "Social",
  },
  {
    title: "Follow the Leader",
    desc: "Follow the leader run — post the convoy",
    points: 150,
    category: "Social",
  },
  {
    title: "Spot a Player",
    desc: "Spot another player in the wild — post the sighting",
    points: 75,
    category: "Social",
  },
  {
    title: "Post Meetup Link",
    desc: "Post a meetup link and get others to join",
    points: 75,
    category: "Social",
  },
  {
    title: "3-Car Roller",
    desc: "3-car roller shot — post the convoy in motion",
    points: 150,
    category: "Social",
  },
  {
    title: "Tacoma–Puyallup Convoy",
    desc: "Tacoma to Puyallup convoy — post the full run",
    points: 150,
    category: "Social",
  },
  {
    title: "Spanaway–Graham Convoy",
    desc: "Spanaway to Graham convoy — document the whole thing",
    points: 150,
    category: "Social",
  },
  {
    title: "Exhaust Vote",
    desc: "Post an exhaust vote — let the crew decide the best sound",
    points: 75,
    category: "Social",
  },
  {
    title: "Cleanest Car Vote",
    desc: "Post a cleanest car vote — let the streets judge",
    points: 75,
    category: "Social",
  },
  {
    title: "Interior Contest",
    desc: "Interior contest with the crew — post the entries",
    points: 75,
    category: "Social",
  },
  {
    title: "Engine Bay Contest",
    desc: "Engine bay contest — post and let the crew vote",
    points: 75,
    category: "Social",
  },
  {
    title: "Color Contest",
    desc: "Color contest — post your build and let the votes roll",
    points: 75,
    category: "Social",
  },
  {
    title: "Sleeper vs Show",
    desc: "Sleeper vs show debate — post your side",
    points: 75,
    category: "Social",
  },
  {
    title: "Night Photo Contest",
    desc: "Night photo contest — post your best night shot",
    points: 75,
    category: "Social",
  },
  {
    title: "Day Photo Contest",
    desc: "Day photo contest — post your cleanest daylight shot",
    points: 75,
    category: "Social",
  },
  {
    title: "Sync Rev",
    desc: "Sync rev with another build — post the clip",
    points: 75,
    category: "Social",
  },
  {
    title: "5-Car Lineup",
    desc: "5-car lineup — organize it and post the shot",
    points: 150,
    category: "Social",
  },
  {
    title: "Twin Car Find",
    desc: "Find a twin car — same make, model, or color — post the match",
    points: 75,
    category: "Social",
  },
  {
    title: "Crew Battle",
    desc: "Crew vs crew challenge — post the battle and results",
    points: 150,
    category: "Social",
  },
  {
    title: "Collab Intro",
    desc: "Collab intro with another player — post the duo",
    points: 150,
    category: "Social",
  },
  {
    title: "Relay Cruise",
    desc: "Relay cruise — each car leads a segment, post the relay",
    points: 150,
    category: "Social",
  },
  {
    title: "Gas Station Meetup",
    desc: "Gas station meetup — pull up, line up, post it",
    points: 75,
    category: "Social",
  },
  {
    title: "Tacoma Convoy",
    desc: "Tacoma convoy — 4+ cars, post the full run",
    points: 150,
    category: "Social",
  },
  {
    title: "Puyallup Sunset Convoy",
    desc: "Puyallup sunset convoy — roll out and catch the light",
    points: 150,
    category: "Social",
  },
  {
    title: "Lot Lineup",
    desc: "Lot lineup — park up clean and post the formation",
    points: 75,
    category: "Social",
  },
  {
    title: "4-Car Roll",
    desc: "4-car rolling shot — coordinate and post the convoy",
    points: 150,
    category: "Social",
  },
  {
    title: "Rain Group Drive",
    desc: "Rain group drive — roll out in the wet and post the recap",
    points: 75,
    category: "Social",
  },
  {
    title: "Judge a Build",
    desc: "Judge another player's build — post your review",
    points: 75,
    category: "Social",
  },
  {
    title: "Budget Mod Vote",
    desc: "Budget mod vote — best mod under $100, let the crew decide",
    points: 75,
    category: "Social",
  },
  {
    title: "Help Install Mod",
    desc: "Help another player install a mod — post the collab",
    points: 75,
    category: "Social",
  },
  {
    title: "Teach a Skill",
    desc: "Teach another player a skill — post the lesson",
    points: 75,
    category: "Social",
  },
  {
    title: "Guess the Mod",
    desc: "Post a mystery mod and let the crew guess",
    points: 75,
    category: "Social",
  },
  {
    title: "Recruit 3 Players",
    desc: "Recruit 3 new players to the crew",
    points: 75,
    category: "Social",
  },
  {
    title: "Host a Meetup",
    desc: "Host a meetup — pick the spot, set the time, run it",
    points: 75,
    category: "Social",
  },
  {
    title: "Street King Vote",
    desc: "Nominate or win a Street King vote — post the results",
    points: 75,
    category: "Social",
  },
  {
    title: "Top 5 Likes",
    desc: "Get your post into the top 5 liked of the week",
    points: 75,
    category: "Social",
  },
  {
    title: "Meet New Player",
    desc: "Meet a new player in person and post the intro",
    points: 75,
    category: "Social",
  },
  {
    title: "Feature Another Car",
    desc: "Feature another player's car in your post",
    points: 75,
    category: "Social",
  },
  {
    title: "Help Detail",
    desc: "Help another player detail their car — post the work",
    points: 75,
    category: "Social",
  },
  {
    title: "Teach Photos",
    desc: "Teach another player how to shoot their car — post the session",
    points: 75,
    category: "Social",
  },
  {
    title: "Host a Shoot",
    desc: "Host a photo shoot for the crew — post the results",
    points: 75,
    category: "Social",
  },
  {
    title: "3-Car Collab",
    desc: "3-car collab post — coordinate with two others",
    points: 75,
    category: "Social",
  },
  {
    title: "Cars & Coffee Post",
    desc: "Cars & coffee meetup — post the shots from the event",
    points: 75,
    category: "Social",
  },
  {
    title: "Ride Trade",
    desc: "Trade rides with another player — post both perspectives",
    points: 75,
    category: "Social",
  },
  {
    title: "4-Car Lineup",
    desc: "4-car lineup — get it organized and post the shot",
    points: 75,
    category: "Social",
  },
  {
    title: "Rev-Off",
    desc: "Rev-off with another build — post the clip and let the crew vote",
    points: 75,
    category: "Social",
  },
  {
    title: "Stance Vote",
    desc: "Stance vote — post your setup and let the crew weigh in",
    points: 75,
    category: "Social",
  },
  {
    title: "Daily Driver Vote",
    desc: "Daily driver vote — is your build a daily or a show car?",
    points: 75,
    category: "Social",
  },

  // --- CREATIVE ---
  {
    title: "Cinematic Edit",
    desc: "Drop a cinematic edit of your car — grade it, cut it, make it fire",
    points: 75,
    category: "Creative",
  },
  {
    title: "Matching Photo",
    desc: "Get a matching photo with another build — coordinate the shot",
    points: 75,
    category: "Creative",
  },
  {
    title: "Recreate a Shot",
    desc: "Recreate a famous or iconic car shot with your own build",
    points: 75,
    category: "Creative",
  },
  {
    title: "Duo Edit",
    desc: "Collab edit with another player — post the final cut",
    points: 75,
    category: "Creative",
  },
  {
    title: "Trade Edits",
    desc: "Trade edits with another player — you edit theirs, they edit yours",
    points: 75,
    category: "Creative",
  },
  {
    title: "B&W Edit",
    desc: "Post a black & white edit of your car — make it cinematic",
    points: 75,
    category: "Creative",
  },
  {
    title: "HDR Edit",
    desc: "Post an HDR edit — bring out every detail",
    points: 75,
    category: "Creative",
  },
  {
    title: "Themed Edit",
    desc: "Post a themed edit — pick a vibe and commit",
    points: 75,
    category: "Creative",
  },
  {
    title: "Build Timeline",
    desc: "Post a build timeline — show the evolution of your car",
    points: 75,
    category: "Creative",
  },
  {
    title: "Old vs New",
    desc: "Old vs new post — before mods vs after mods",
    points: 75,
    category: "Creative",
  },
  {
    title: "Custom Logo",
    desc: "Design and post a custom logo for your build or crew",
    points: 75,
    category: "Creative",
  },
  {
    title: "Banner Design",
    desc: "Design a banner for your page or crew and post it",
    points: 75,
    category: "Creative",
  },
  {
    title: "Edit Swap",
    desc: "Edit swap with another player — post both results",
    points: 75,
    category: "Creative",
  },
  {
    title: "Duo Series",
    desc: "Start a duo series with another player — post episode 1",
    points: 75,
    category: "Creative",
  },
  {
    title: "Color Match",
    desc: "Color match edit — match your car to the environment",
    points: 75,
    category: "Creative",
  },
  {
    title: "Team Theme",
    desc: "Team theme post — coordinate an aesthetic with your crew",
    points: 75,
    category: "Creative",
  },
  {
    title: "Group Edit",
    desc: "Group edit — compile clips from multiple players into one post",
    points: 75,
    category: "Creative",
  },
  // --- SKILL/TRACK ---
  {
    title: "Rolling Drift",
    desc: "Record a rolling drift (private lot or track only)",
    points: 175,
    category: "Skill",
  },
  {
    title: "Cone Slalom POV",
    desc: "Capture a cone slalom POV",
    points: 125,
    category: "Skill",
  },
  {
    title: "0-60 Personal Best",
    desc: "Track your personal best 0–60 time at a safe track",
    points: 150,
    category: "Skill",
  },
  {
    title: "Quarter Mile Pass",
    desc: "Track a timed quarter-mile pass at a legal strip",
    points: 150,
    category: "Skill",
  },
  {
    title: "Smooth Launch Compare",
    desc: "Record a smooth launch comparison with a friend",
    points: 125,
    category: "Skill",
  },
  {
    title: "POV Drift Session",
    desc: "POV drift session (closed lot)",
    points: 150,
    category: "Skill",
  },
  {
    title: "Timed Handling Lap",
    desc: "Track a timed handling lap at a safe venue",
    points: 150,
    category: "Skill",
  },
  {
    title: "Group POV Chase",
    desc: "Group POV chase sequence (track or lot)",
    points: 150,
    category: "Skill",
  },
  {
    title: "Tandem Acceleration",
    desc: "Tandem acceleration clip with a crew member",
    points: 125,
    category: "Skill",
  },
  {
    title: "Staggered Rolling Formation",
    desc: "Staggered rolling formation with crew",
    points: 150,
    category: "Skill",
  },
  {
    title: "Timed Slalom Challenge",
    desc: "Timed slalom run on a closed lot",
    points: 125,
    category: "Skill",
  },
  {
    title: "Slow Reverse Challenge",
    desc: "Perfect slow reverse parking challenge",
    points: 100,
    category: "Skill",
  },
  {
    title: "Traction Control Toggle POV",
    desc: "Traction control toggle POV video",
    points: 100,
    category: "Skill",
  },
  {
    title: "Acceleration Pedal Input POV",
    desc: "Acceleration pedal input POV",
    points: 100,
    category: "Skill",
  },
  {
    title: "Cornering POV",
    desc: "Cornering POV at a safe venue",
    points: 100,
    category: "Skill",
  },
  // --- PHOTO ---
  {
    title: "Night Fog Light Shot",
    desc: "Night fog light shot creative photo",
    points: 75,
    category: "Photo",
  },
  {
    title: "Underbridge Cinematic",
    desc: "Underbridge cinematic photo",
    points: 75,
    category: "Photo",
  },
  {
    title: "Golden Hour Wheel Close-Up",
    desc: "Golden hour wheel close-up shot",
    points: 50,
    category: "Photo",
  },
  {
    title: "Headlight Streak Long Exposure",
    desc: "Headlight streak long exposure photo",
    points: 100,
    category: "Photo",
  },
  {
    title: "Tail Light Trail",
    desc: "Tail light trail long exposure photo",
    points: 100,
    category: "Photo",
  },
  {
    title: "Wet Pavement Reflection",
    desc: "Car reflection on wet pavement",
    points: 75,
    category: "Photo",
  },
  {
    title: "Silhouette Sunrise",
    desc: "Silhouette shot against sunrise",
    points: 75,
    category: "Photo",
  },
  {
    title: "City Skyline Car Photo",
    desc: "Car + city skyline photo",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rearview Mirror Reflection",
    desc: "Rearview mirror reflection creative shot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rain Tire Spin Film",
    desc: "Film your tires spinning in the rain",
    points: 100,
    category: "Photo",
  },
  {
    title: "Creative License Plate",
    desc: "Creative license plate photo",
    points: 50,
    category: "Photo",
  },
  {
    title: "Engine Bay Lighting Shot",
    desc: "Engine bay lighting shot",
    points: 50,
    category: "Photo",
  },
  {
    title: "Interior Vents Detail",
    desc: "Detail interior vents/trim close-up",
    points: 50,
    category: "Photo",
  },
  {
    title: "POV Shift Lever",
    desc: "POV shift lever shot",
    points: 50,
    category: "Photo",
  },
  {
    title: "Pedal Box Close-Up",
    desc: "Pedal box close-up photo",
    points: 50,
    category: "Photo",
  },
  {
    title: "Steering Wheel Shot",
    desc: "Steering wheel cosmetic shot",
    points: 50,
    category: "Photo",
  },
  {
    title: "Rear Seat Setup",
    desc: "Rear seat setup photo",
    points: 50,
    category: "Photo",
  },
  {
    title: "Interior Ambient Lighting",
    desc: "Interior ambient lighting video",
    points: 75,
    category: "Photo",
  },
  {
    title: "Dashboard Cluster Close-Up",
    desc: "Dashboard cluster close-up",
    points: 50,
    category: "Photo",
  },
  {
    title: "Sunset Rim Glow",
    desc: "Sunset rim glow photo",
    points: 75,
    category: "Photo",
  },
  {
    title: "Shadow Silhouette",
    desc: "Shadow silhouette creative shot",
    points: 75,
    category: "Photo",
  },
  {
    title: "Minimalist Car Part Close-Up",
    desc: "Minimalist close-up car part photo",
    points: 50,
    category: "Photo",
  },
  {
    title: "Bokeh Lights Photo",
    desc: "Creative bokeh photo with lights",
    points: 75,
    category: "Photo",
  },
  {
    title: "Night vs Day Comparison",
    desc: "Night vs day photo comparison",
    points: 75,
    category: "Photo",
  },
  {
    title: "Rain vs Dry Pavement",
    desc: "Rain vs dry pavement shot comparison",
    points: 75,
    category: "Photo",
  },
  {
    title: "Headlight vs Street Light",
    desc: "Headlight vs ambient street light shot",
    points: 75,
    category: "Photo",
  },
  // --- CONTENT/VIDEO ---
  {
    title: "Mini Build Documentary",
    desc: "Mini documentary clip of your build",
    points: 125,
    category: "Content",
  },
  {
    title: "Passenger Car Review",
    desc: "Record a passenger's review of your car",
    points: 75,
    category: "Content",
  },
  {
    title: "Before vs After Mod Clip",
    desc: "Before vs after mod clip",
    points: 100,
    category: "Content",
  },
  {
    title: "1-Minute Highlight Reel",
    desc: "Create a 1-minute highlight reel with crew",
    points: 200,
    category: "Content",
  },
  {
    title: "Cinematic Crew Compilation",
    desc: "Make a cinematic compilation with crew",
    points: 175,
    category: "Content",
  },
  {
    title: "POV Backseat Post",
    desc: "Post a POV from backseat",
    points: 75,
    category: "Content",
  },
  {
    title: "Slow-Mo Burnout Clip",
    desc: "Create a slow-mo burnout clip (legal/closed lot)",
    points: 150,
    category: "Content",
  },
  {
    title: "Dual POV Rolling Clip",
    desc: "Dual POV rolling clip with a friend",
    points: 125,
    category: "Content",
  },
  {
    title: "Passenger POV Review",
    desc: "Take a passenger POV review ride video",
    points: 75,
    category: "Content",
  },
  {
    title: "Driver POV Review",
    desc: "Record driver POV review ride",
    points: 75,
    category: "Content",
  },
  {
    title: "Full Lap POV",
    desc: "Capture a full lap POV (track or lot)",
    points: 150,
    category: "Content",
  },
  {
    title: "Shift Timing Video",
    desc: "Show shift timing in a video",
    points: 100,
    category: "Content",
  },
  {
    title: "Smooth Braking POV",
    desc: "Smooth braking POV video",
    points: 75,
    category: "Content",
  },
  {
    title: "Full Route Drive Commentary",
    desc: "Document a full route drive with commentary",
    points: 125,
    category: "Content",
  },
  {
    title: "Interior Lighting Experiment",
    desc: "Interior lighting experiment post",
    points: 75,
    category: "Content",
  },
  {
    title: "Dash vs Rear Seat POV",
    desc: "Dash vs rear seat POV video",
    points: 75,
    category: "Content",
  },
  {
    title: "Trunk Audio Showcase",
    desc: "Trunk audio showcase video",
    points: 75,
    category: "Content",
  },
  // --- SOCIAL/CREW ---
  {
    title: "Group Garage Tour",
    desc: "Group garage tour with crew members",
    points: 125,
    category: "Social",
  },
  {
    title: "Detailing Workshop",
    desc: "Host a small detailing workshop",
    points: 100,
    category: "Social",
  },
  {
    title: "Mod Tutorial",
    desc: "Create a mini tutorial for a mod",
    points: 100,
    category: "Social",
  },
  {
    title: "Parts Swap Doc",
    desc: "Swap parts with a friend and document it",
    points: 100,
    category: "Social",
  },
  {
    title: "Crew Build Comparison",
    desc: "Crew build comparison post",
    points: 100,
    category: "Social",
  },
  {
    title: "Rare Parts Feature",
    desc: "Feature another player's rare parts",
    points: 75,
    category: "Social",
  },
  {
    title: "Tire Brand Comparison",
    desc: "Compare tire brands in a post",
    points: 75,
    category: "Social",
  },
  {
    title: "Brake Pad Comparison",
    desc: "Brake pad comparison video",
    points: 75,
    category: "Social",
  },
  {
    title: "Suspension vs Stock",
    desc: "Suspension vs stock post",
    points: 75,
    category: "Social",
  },
  {
    title: "Exhaust Sound Collab",
    desc: "Exhaust sound test collaboration with crew",
    points: 100,
    category: "Social",
  },
  {
    title: "Tacoma to Puyallup Convoy",
    desc: "Document convoy from Tacoma to Puyallup",
    points: 175,
    category: "Social",
  },
  {
    title: "Spanaway to Graham Convoy",
    desc: "Document convoy from Spanaway to Graham",
    points: 175,
    category: "Social",
  },
  {
    title: "Night Convoy Lighting",
    desc: "Night convoy lighting show",
    points: 150,
    category: "Social",
  },
  {
    title: "Sunset Convoy Photo",
    desc: "Sunset convoy photo with crew",
    points: 125,
    category: "Social",
  },
  {
    title: "Rain Convoy Creative Edit",
    desc: "Rain convoy creative edit",
    points: 125,
    category: "Social",
  },
  {
    title: "Foggy Day Convoy",
    desc: "Foggy day convoy photo",
    points: 125,
    category: "Social",
  },
  {
    title: "Morning Convoy Sunrise",
    desc: "Morning convoy sunrise shot",
    points: 125,
    category: "Social",
  },
  {
    title: "Tire Setup Judge",
    desc: "Judge another player's tire setup",
    points: 75,
    category: "Social",
  },
  {
    title: "Wheel Fitment Judge",
    desc: "Judge wheel fitment and stance",
    points: 75,
    category: "Social",
  },
  {
    title: "Vinyl Wrap Judge",
    desc: "Judge vinyl/wrap designs",
    points: 75,
    category: "Social",
  },
  {
    title: "Interior Mods Judge",
    desc: "Judge interior mods",
    points: 75,
    category: "Social",
  },
  {
    title: "Lighting Mods Judge",
    desc: "Judge lighting mods",
    points: 75,
    category: "Social",
  },
  {
    title: "Best Car Theme Vote",
    desc: "Crew votes on best car theme",
    points: 100,
    category: "Social",
  },
  {
    title: "Best Classic Build Vote",
    desc: "Crew votes on best classic build",
    points: 100,
    category: "Social",
  },
  {
    title: "Best Sleeper Build Vote",
    desc: "Crew votes on best sleeper build",
    points: 100,
    category: "Social",
  },
  {
    title: "Best Daily Driver Vote",
    desc: "Crew votes on best daily driver",
    points: 100,
    category: "Social",
  },
  {
    title: "Best Track Setup Vote",
    desc: "Crew votes on best track setup",
    points: 100,
    category: "Social",
  },
  {
    title: "Photo Editing Challenge",
    desc: "Host a photo editing challenge",
    points: 100,
    category: "Social",
  },
  {
    title: "Recreate Pro Car Photo",
    desc: "Recreate a pro car photo style",
    points: 100,
    category: "Social",
  },
  {
    title: "Feature Friend Car Story",
    desc: "Feature friend's car in story post",
    points: 75,
    category: "Social",
  },
  {
    title: "Trade Camera Angles",
    desc: "Trade camera angles with a friend",
    points: 75,
    category: "Social",
  },
  {
    title: "Compare Exhaust Tones",
    desc: "Compare exhaust tones with a friend",
    points: 100,
    category: "Social",
  },
  // --- LOCATION ---
  {
    title: "Five Guys Check-In",
    desc: "Check in at Five Guys",
    points: 25,
    category: "Location",
  },
  {
    title: "In-N-Out Check-In",
    desc: "Check in at In-N-Out Burger",
    points: 25,
    category: "Location",
  },
  {
    title: "MOD Pizza Check-In",
    desc: "Check in at MOD Pizza",
    points: 25,
    category: "Location",
  },
  {
    title: "Spanaway Park Check-In",
    desc: "Check in at Spanaway Park",
    points: 25,
    category: "Location",
  },
  {
    title: "Wright Park Check-In",
    desc: "Check in at Wright Park",
    points: 25,
    category: "Location",
  },
  {
    title: "Coffee Shop Crew Meet",
    desc: "Coffee shop meet with crew check-in",
    points: 50,
    category: "Location",
  },
  {
    title: "Route Map Screenshot",
    desc: "Post a map screenshot of your route",
    points: 50,
    category: "Location",
  },
  {
    title: "Three Parks Cruise",
    desc: "Cruise to three parks and document",
    points: 75,
    category: "Location",
  },
  {
    title: "City vs Suburb Drive",
    desc: "Post a city vs suburb drive comparison",
    points: 75,
    category: "Location",
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  Race: "text-neon-green bg-neon-green/10",
  Drift: "text-neon-orange bg-neon-orange/10",
  Social: "text-neon-purple bg-neon-purple/10",
  Seek: "text-blue-400 bg-blue-400/10",
  Content: "text-cyan-400 bg-cyan-400/10",
  Location: "text-yellow-400 bg-yellow-400/10",
  "Car Care": "text-emerald-400 bg-emerald-400/10",
  Skill: "text-rose-400 bg-rose-400/10",
  Creative: "text-violet-400 bg-violet-400/10",
  Photo: "text-sky-400 bg-sky-400/10",
  Drive: "text-orange-400 bg-orange-400/10",
};

export default function MissionsTab() {
  const { actor, isFetching } = useActor();
  const [missions] = useState(DEFAULT_MISSIONS);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [sessionPoints, setSessionPoints] = useState(0);

  const loadCompleted = useCallback(async () => {
    if (!actor) return;
    try {
      const completedTitles = (await (
        actor as any
      ).getCompletedMissions()) as string[];
      setCompleted(new Set(completedTitles));
    } catch {
      // fallback - keep empty
    }
  }, [actor]);

  useEffect(() => {
    if (!isFetching) {
      loadCompleted();
    }
  }, [loadCompleted, isFetching]);

  const handleComplete = async (title: string, points: number) => {
    if (completed.has(title)) return;
    try {
      if (actor) {
        await (actor as any).completeMission(title, BigInt(points));
      }
      setCompleted((prev) => new Set([...prev, title]));
      setSessionPoints((prev) => prev + points);
      toast.success(`Mission complete! +${points} pts`);
    } catch {
      toast.error("Failed to save mission. Try again.");
    }
  };

  const totalPoints = missions.reduce((sum, m) => sum + m.points, 0);
  const earnedPoints = missions
    .filter((m) => completed.has(m.title))
    .reduce((sum, m) => sum + m.points, 0);
  const progressPct = totalPoints > 0 ? (earnedPoints / totalPoints) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Missions Banner */}
      <div className="relative w-full overflow-hidden">
        <img
          src="/assets/generated/drift-car.dim_800x400.jpg"
          alt="Missions"
          className="w-full h-40 object-cover"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.style.display = "none";
            const placeholder = target.nextElementSibling as HTMLElement;
            if (placeholder) placeholder.style.display = "flex";
          }}
        />
        <div
          className="w-full h-40 bg-gradient-to-br from-zinc-900 to-zinc-800 items-center justify-center hidden"
          aria-hidden="true"
        >
          <span className="text-2xl font-black text-neon-green font-display uppercase">
            Missions
          </span>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs text-neon-orange uppercase tracking-widest font-bold">
                Underground
              </span>
              <h2 className="font-display text-2xl font-black uppercase tracking-wide text-white">
                Street Missions
              </h2>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-bold text-neon-orange">
                {earnedPoints}
              </div>
              <div className="text-xs text-white/60">/ {totalPoints} pts</div>
            </div>
          </div>
          <Progress value={progressPct} className="h-1.5 bg-white/20 mt-2" />
          <p className="text-xs text-white/50 mt-1">
            Complete missions to earn points · {completed.size}/
            {missions.length} completed
          </p>
        </div>
      </div>

      <div className="px-4 space-y-6">
        {/* Session Points */}
        {sessionPoints > 0 && (
          <div className="flex items-center gap-2 bg-neon-green/10 border neon-border-green rounded-lg px-4 py-2.5">
            <span className="text-neon-green font-bold text-sm">
              +{sessionPoints} pts earned this session!
            </span>
          </div>
        )}

        {/* Facebook Banner */}
        <a
          href="https://www.facebook.com/groups/1492046709209286/?ref=share&mibextid=NSMWBT"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 bg-blue-600/10 border border-blue-500/40 rounded-xl px-4 py-3 hover:bg-blue-600/20 transition-all group"
        >
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 text-white font-black text-sm">
            f
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-blue-400 uppercase tracking-wider">
              Post All Content to Facebook
            </p>
            <p className="text-xs text-muted-foreground leading-snug">
              All game content, photos, and videos must be posted to the Tacoma
              Street Kingz Facebook page to count. Tap to open the group.
            </p>
          </div>
          <span className="text-blue-400 text-xs font-bold group-hover:translate-x-0.5 transition-transform">
            →
          </span>
        </a>

        {/* Missions List */}
        <div className="space-y-3" data-ocid="missions.list">
          {missions.map((mission, idx) => (
            <motion.div
              key={mission.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.02, 1) }}
              className={`bg-card border rounded-xl p-4 transition-all ${
                completed.has(mission.title)
                  ? "border-neon-green opacity-70"
                  : "border-border hover:border-muted-foreground"
              }`}
              data-ocid={`missions.item.${idx + 1}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                        CATEGORY_COLORS[mission.category] ??
                        "text-muted-foreground bg-muted"
                      }`}
                    >
                      {mission.category}
                    </span>
                    {completed.has(mission.title) && (
                      <Badge className="bg-neon-green/10 text-neon-green border-0 text-xs">
                        Done
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-display font-bold text-base uppercase tracking-wide">
                    {mission.title}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {mission.desc}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display text-lg font-bold text-neon-orange">
                    {mission.points}
                  </div>
                  <div className="text-xs text-muted-foreground">pts</div>
                </div>
              </div>
              {!completed.has(mission.title) && (
                <Button
                  size="sm"
                  onClick={() => handleComplete(mission.title, mission.points)}
                  data-ocid={`missions.${idx + 1}.primary_button`}
                  className="w-full mt-3 bg-primary text-primary-foreground text-xs uppercase tracking-wider"
                >
                  Mark Complete
                </Button>
              )}
            </motion.div>
          ))}
        </div>

        {missions.length === 0 && (
          <div className="text-center py-12" data-ocid="missions.empty_state">
            <p className="text-muted-foreground text-sm">
              No missions available.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
