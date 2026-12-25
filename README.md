# advent-of-0g-door-1
Advent of 0G Door I: first 0GM-2.0 call from code, letter to my agent Noel. #Adventof0G

## Door II - The Toy Factory (25 Dec)

Noel is now a small multi-turn chat app in `src/chat.ts`: my own system prompt
(Noel the Christmas toy-maker), my own name for the agent, and a new feature -
the Toybench wish list. Any message saying "add to my wish list: ..." is
collected into `data/wish-list.json`, and Noel quotes the list back.

It has a real conversation of 6 messages, all from my own code, on model
`0gm-2.0` with the `X-0G-Source-Id: advent-of-0g` campaign header, and every
turn is appended to `data/log.jsonl` so the log keeps growing for Door III.

Run it with `ZG_API_KEY=<your pc.0g.ai key> node src/chat.ts` (Node 22+).
#Adventof0G @0G_labs
