# tacticus-gw-token-checker
An offline Guild War stat tracking tool. The goal is that it's a tool a warmaster would use to monitor their guilds war efforts. 

13 Dec 2026: Added a score-over-time graph for both guilds. It replaces the barely useful total gw stats table. Open circles mark each wipe, and hovering shows both scores at that moment.

12 Dec 2026: Added multiwar stat tracking as well as a few changes to the backend so things only load when called (to deal with the lag from so many json files). Added a few QoL things like loading jsons from a folder and a clear indication of which side won the war. 

25 Nov 2026: Added the 3 new war maps. Took a guess on their spawn points based on how I think the game pulls that data. Could be wrong, will update as needed. Thinking about adding a panel that's focused on the maps and how the def and atks did on there. Which requires batch processing first. Which requires refactoring the code a bit. Also added GW Synergies to replace GW Comps. I think this is a bit more informative, and easier to maintain.  

03 Sept 2026: Added the war map sometime 2 months ago, I guess. It streamlines a lot of the work warmasters do to present their guild with the tiles they are on and the map layout. Still no GW replay function. A lot of the pieces are in place though. Also added a war token performance overlay with pips of different color representing the usage of that token. And lastly, I have written out in text what buttons do to be more clear.

11 May 2026: Added maps two weeks ago, forgot to document. Added 2 more overlays that show all failed hits in your guild and top 10 performance battles. Got the tough maps and tough team bonuses working for the performance score. Planning to start work on tile mapping with images, with the eventual goal of a full battle replay showing the tiles hit and falling as the time runs through accurately. And maybe an automated grid solver if I can convince myself it's possible.

15 Apr 2026: Added another performance stat (🔷). It's a weighted stat between Performance (⭐) and Attack Score (⚔️). Added automated season detection based on timestamps. Added some GW map:tile history to determine what maps the battles were fought on. This allows me to add map images and unit icons. Saw it first on murky's Tacticus Tracker (https://tacticus.xyz/) and I liked the look. Spent some time writing a hex grid mapper for Tacticus assets. Msg me if you want to use it. Added a demo button since I saw A_Tin_Can's RaidMan Replays (https://replays.tacticus-raidman.com/public/replays) use it and I liked the idea.

03 Apr 2026: Added battle details (⚔️,🛡️), sorting (🏆), a performance stat (⭐), default line tracking (🤖), more buttons to be mobile friendly. The performance stat was given to me by HarqAlAda. Still a lot more optimizations to do but it's in a decent enough state atm.
