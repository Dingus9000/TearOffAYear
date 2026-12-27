/* All quiz content lives here. SPOILERS BELOW!
 *
 * - sets holds one full game each. Add another set to the list and it appears in the menu.
 * - Each category needs the same number of clues, easiest first.
 * - month is 1-12. day is optional; leave it out if there is no single day.
 * - source is the page behind the clue; it is linked once the answer is shown.
 */
const QUIZ = {
  year: 2026,
  values: [100, 200, 300, 400, 500],
  sets: [
    {
      name: "Set 1",
      categories: [
        {
          name: "Games",
          clues: [
            {
              month: 11, day: 19,
              clue: "After a 13-year wait, this sequel finally came out and took a reported $3.79 billion on its first day.",
              answer: "What is Grand Theft Auto VI?",
              source: "https://en.wikipedia.org/wiki/2026_in_video_games"
            },
            {
              month: 11, day: 5,
              clue: "Nintendo remade this 1998 Zelda adventure for the Switch 2, and it won Best Art Direction at The Game Awards.",
              answer: "What is Ocarina of Time?",
              source: "https://www.gamespot.com/articles/the-game-awards-2026-winners-nominees/"
            },
            {
              month: 2, day: 27,
              clue: "Leon S. Kennedy returned alongside newcomer Grace Ashcroft in this Capcom horror game.",
              answer: "What is Resident Evil Requiem?",
              source: "https://news.instant-gaming.com/en/articles/23450-2026-have-the-most-anticipated-games-stood-the-test-of-the-public"
            },
            {
              month: 12, day: 10,
              clue: "This sequel from the Espoo studio Remedy was up for Game of the Year at The Game Awards.",
              answer: "What is Control Resonant?",
              source: "https://www.gamespot.com/articles/the-game-awards-2026-winners-nominees/"
            },
            {
              month: 8, day: 4,
              clue: "House House, the studio behind Untitled Goose Game, won Games for Impact at The Game Awards with this multiplayer game.",
              answer: "What is Big Walk?",
              source: "https://www.pushsquare.com/guides/all-the-game-awards-2026-winners"
            }
          ]
        },
        {
          name: "Movies",
          clues: [
            {
              month: 7, day: 31,
              clue: "The year's biggest film made more than $2.5 billion and put Tom Holland back in a very familiar suit.",
              answer: "What is Spider-Man: Brand New Day?",
              source: "https://www.the-numbers.com/box-office-records/worldwide/all-movies/cumulative/released-in-2026"
            },
            {
              month: 7, day: 17,
              clue: "Christopher Nolan's highest-grossing film ever is this version of an ancient Greek epic.",
              answer: "What is The Odyssey?",
              source: "https://en.wikipedia.org/wiki/2026_in_film"
            },
            {
              month: 3, day: 15,
              clue: "Paul Thomas Anderson's thriller won six Oscars, including Best Picture.",
              answer: "What is One Battle After Another?",
              source: "https://pbs.org/newshour/arts/heres-a-full-list-of-2026-academy-awards-winners"
            },
            {
              month: 4, day: 24,
              clue: "With a first name for a title, this became the first biopic to pass $1 billion worldwide.",
              answer: "What is Michael?",
              source: "https://en.wikipedia.org/wiki/2026_in_film"
            },
            {
              month: 5,
              clue: "Reportedly made for just $750,000, this one-word horror film went on to gross more than $500 million.",
              answer: "What is Obsession?",
              source: "https://en.wikipedia.org/wiki/2026_in_film"
            }
          ]
        },
        {
          name: "Popular culture",
          clues: [
            {
              month: 7, day: 3,
              clue: "About 1,000 guests filled Madison Square Garden for this couple's wedding.",
              answer: "Who are Taylor Swift and Travis Kelce?",
              source: "https://www.aol.com/articles/biggest-pop-culture-moments-2026-080000000.html"
            },
            {
              month: 11, day: 16,
              clue: "Already a vampire and a Batman, this actor was announced as the next James Bond.",
              answer: "Who is Robert Pattinson?",
              source: "https://nz.news.yahoo.com/pop-culture-moments-defined-2026-120147892.html"
            },
            {
              month: 2, day: 8,
              clue: "This Puerto Rican star played the Super Bowl halftime show a week after winning the Grammy for Album of the Year.",
              answer: "Who is Bad Bunny?",
              source: "https://www.sfchronicle.com/entertainment/article/2026-pop-culture-moments-22597749.php"
            },
            {
              month: 5, day: 16,
              clue: "DARA and the song “Bangaranga” gave this country its first Eurovision win.",
              answer: "What is Bulgaria?",
              source: "https://www.hollywoodreporter.com/music/music-news/eurovision-winner-bulgaria-israel-second-place-standings-1236597789/"
            },
            {
              month: 7, day: 19,
              clue: "This Spain forward scored the only goal of the World Cup final, in the 106th minute against Argentina.",
              answer: "Who is Ferran Torres?",
              source: "https://ayerhsmagazine.com/2026/11/19/pop-culture-moments-2026/"
            }
          ]
        },
        {
          name: "Internet culture",
          clues: [
            {
              month: 2,
              clue: "Punch, a baby macaque in a Japanese zoo, went viral for clinging to a plush orangutan from this store.",
              answer: "What is IKEA?",
              source: "https://meme.com/meme-of-the-year/2026"
            },
            {
              month: 1, day: 1,
              clue: "Dog filters and skinny jeans came back when people decided that 2026 was the new version of this year.",
              answer: "What is 2016?",
              source: "https://en.wikipedia.org/wiki/2026_is_the_new_2016"
            },
            {
              month: 7,
              clue: "Fans and players of this country sat down and rowed an invisible longship at the World Cup.",
              answer: "What is Norway?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 4,
              clue: "TikTok “speedrunners” raced to see how deep they could get into this organisation's buildings before being thrown out.",
              answer: "What is the Church of Scientology?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 9,
              clue: "Elizabeth Holmes asking “Why would I deceive you?” became a meme thanks to a documentary co-directed by this deadpan comedian.",
              answer: "Who is Nathan Fielder?",
              source: "https://www.bu.edu/articles/2026/26-defining-memes-of-2026/"
            }
          ]
        },
        {
          name: "Things that happened in Finland",
          clues: [
            {
              month: 5, day: 31,
              clue: "The Lions won ice hockey World Championship gold by beating this host nation 1–0 in overtime.",
              answer: "What is Switzerland?",
              source: "https://www.ess.fi/urheilu/9496691"
            },
            {
              month: 5, day: 16,
              clue: "Linda Lampenius and Pete Parkkonen finished sixth at Eurovision with this fiery song.",
              answer: "What is “Liekinheitin”?",
              source: "https://www.eurovision.com/eurovision-song-contest/vienna-2026/all-participants/linda-lampenius-x-pete-parkkonen/"
            },
            {
              month: 9,
              clue: "This company announced €13 billion for data centres, mainly in Muhos and Kajaani, then apologised over forest logged without permits.",
              answer: "What is Google?",
              source: "https://suomenkuvalehti.fi/paajutut/harhautuneita-drooneja-ja-helleaaltoja-14-kuvaa-joista-vuosi-2026-muistetaan/"
            },
            {
              month: 4, day: 18,
              clue: "Walkers were the first to cross this new Helsinki bridge, which is about 1.2 kilometres long.",
              answer: "What is the Kruunuvuori Bridge (Kruunuvuorensilta)?",
              source: "https://suomenkuvalehti.fi/paajutut/harhautuneita-drooneja-ja-helleaaltoja-14-kuvaa-joista-vuosi-2026-muistetaan/"
            },
            {
              month: 8, day: 12,
              clue: "At 23, she threw the hammer 76.28 metres in Birmingham to become European champion.",
              answer: "Who is Silja Kosonen?",
              source: "https://www.sss.fi/2026/08/silja-kosonen-voitti-moukarinheiton-euroopan-mestaruuden-ja-avasi-suomen-mitalitilin-birminghamissa/"
            }
          ]
        }
      ],
      final: {
        category: "A very long trip",
        month: 4, day: 6,
        clue: "Four astronauts went more than 252,000 miles from Earth on this mission, the first crewed flight around the Moon since 1972.",
        answer: "What is Artemis II?",
        source: "https://ayerhsmagazine.com/2026/11/19/pop-culture-moments-2026/"
      }
    },
    {
      name: "Set 2",
      categories: [
        {
          name: "Games",
          clues: [
            {
              month: 3, day: 5,
              clue: "This cosy Pokémon spin-off for the Switch 2 won Best Sim/Strategy Game at The Game Awards.",
              answer: "What is Pokémon Pokopia?",
              source: "https://www.videogameschronicle.com/news/the-game-awards-2026-complete-list-of-winners-as-gta-6-wins-game-of-the-year-and-7-more-awards/"
            },
            {
              month: 5, day: 27,
              clue: "The makers of Hitman told the origin story of a very famous British spy in this game.",
              answer: "What is 007 First Light?",
              source: "https://radio.foxnews.com/?p=286101"
            },
            {
              month: 6, day: 29,
              clue: "Valve started selling this cube-shaped living-room PC, with prices from $1,049.",
              answer: "What is the Steam Machine?",
              source: "https://en.wikipedia.org/wiki/Steam_Machine"
            },
            {
              month: 9, day: 29,
              clue: "First released in 2015, this role-playing game came back remastered and won Best Ongoing Game at The Game Awards.",
              answer: "What is The Witcher 3: Wild Hunt?",
              source: "https://en.wikipedia.org/wiki/2026_in_video_games"
            },
            {
              month: 12, day: 10,
              clue: "The studio Rebel Wolves won Best RPG at The Game Awards with this game.",
              answer: "What is The Blood of Dawnwalker?",
              source: "https://dotesports.com/general/news/the-game-awards-2026-winners"
            }
          ]
        },
        {
          name: "Movies",
          clues: [
            {
              month: 4, day: 1,
              clue: "A plumber went to space in this sequel, the first film released in 2026 to pass $1 billion.",
              answer: "What is The Super Mario Galaxy Movie?",
              source: "https://en.wikipedia.org/wiki/2026_in_film"
            },
            {
              month: 5, day: 1,
              clue: "Miranda Priestly came back to the big screen in this sequel.",
              answer: "What is The Devil Wears Prada 2?",
              source: "https://www.sfchronicle.com/entertainment/article/2026-pop-culture-moments-22597749.php"
            },
            {
              month: 3, day: 15,
              clue: "A girl group fights evil between concerts in this film, which won the Oscar for Best Animated Feature.",
              answer: "What is KPop Demon Hunters?",
              source: "https://pbs.org/newshour/arts/heres-a-full-list-of-2026-academy-awards-winners"
            },
            {
              month: 3, day: 15,
              clue: "She won the Best Actress Oscar for “Hamnet”.",
              answer: "Who is Jessie Buckley?",
              source: "https://www.irishtimes.com/culture/film/2026/03/16/oscars-2026-full-list-of-winners-including-jessie-buckley-and-richard-baneham/"
            },
            {
              month: 1, day: 22,
              clue: "“Sinners” set a record by getting this many Oscar nominations.",
              answer: "What is 16?",
              source: "https://pbs.org/newshour/arts/heres-a-full-list-of-2026-academy-awards-winners"
            }
          ]
        },
        {
          name: "Popular culture",
          clues: [
            {
              month: 3,
              clue: "This K-pop group made its comeback after nearly four years with the album “Arirang”.",
              answer: "Who are BTS?",
              source: "https://ayerhsmagazine.com/2026/11/19/pop-culture-moments-2026/"
            },
            {
              month: 4,
              clue: "At Coachella he sat at a laptop and sang along to his own old YouTube videos.",
              answer: "Who is Justin Bieber?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 6, day: 13,
              clue: "This team won the NBA championship for the first time since 1973.",
              answer: "Who are the New York Knicks?",
              source: "https://dailytarheel.com/493434/year-in-review/from-the-fifa-world-cup-to-record-breaking-films-here-are-the-biggest-pop-culture-moments-of-2026/"
            },
            {
              month: 2,
              clue: "This American figure skater had quit competing, then came back and won two Olympic golds in Milan.",
              answer: "Who is Alysa Liu?",
              source: "https://www.dazeddigital.com/life-culture/article/71527/1/the-pop-culture-moments-that-defined-2026-wuthering-heights-charli-xcx"
            },
            {
              month: 9,
              clue: "Her country hit “Choosin' Texas” beat Mariah Carey's Christmas classic to become the longest-running US number one ever.",
              answer: "Who is Ella Langley?",
              source: "https://www.billboard.com/lists/ella-langley-choosin-texas-hot-100-number-one-chart-record/"
            }
          ]
        },
        {
          name: "Internet culture",
          clues: [
            {
              month: 3, day: 13,
              clue: "An AI-made parody of “Love Island” went viral on TikTok. All its contestants were this kind of food.",
              answer: "What is fruit?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 1, day: 7,
              clue: "In “Conformity Gate”, fans of this series waited for a secret real ending that never came.",
              answer: "What is Stranger Things?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 5,
              clue: "“He is 20 years old” became a joke about the director of this horror film, based on an internet legend about endless empty rooms.",
              answer: "What is Backrooms?",
              source: "https://ayerhsmagazine.com/2026/11/19/memes-of-2026/"
            },
            {
              month: 2, day: 1,
              clue: "At the Grammys, this singer became a meme by giving Record of the Year to Luther Vandross, who died in 2005.",
              answer: "Who is Cher?",
              source: "https://www.rte.ie/entertainment/2026/0202/1556350-cher-calls-lamar-luther-vandross-at-grammy-awards"
            },
            {
              month: 12, day: 1,
              clue: "Oxford's Word of the Year means low-quality AI-made content that tries to sway opinions.",
              answer: "What is slopaganda?",
              source: "https://corp.oup.com/news/slopaganda-is-the-oxford-word-of-the-year-2026/"
            }
          ]
        },
        {
          name: "Things that happened in Finland",
          clues: [
            {
              month: 2, day: 22,
              clue: "Finland came home from the Winter Olympics with six medals, but none of this colour.",
              answer: "What is gold?",
              source: "https://www.suomiurheilu.com/talviolympialaiset-2026/"
            },
            {
              month: 10, day: 26,
              clue: "The music house Fuuga opened by the river in this city.",
              answer: "What is Turku?",
              source: "https://yle.fi/a/74-20250051"
            },
            {
              month: 5, day: 31,
              clue: "This 20-year-old scored the overtime goal that made the Lions ice hockey world champions.",
              answer: "Who is Konsta Helenius?",
              source: "https://www.ess.fi/urheilu/9496691"
            },
            {
              month: 8, day: 16,
              clue: "She won the European Championship marathon by almost five minutes.",
              answer: "Who is Alisa Vainio?",
              source: "https://www.yleisurheilu.fi/uutinen/vainio-mykistavan-ylivoimainen-em-maratonilla/"
            },
            {
              month: 7, day: 21,
              clue: "Parliament was called back from its summer break over €35 million in state support for this planned arena.",
              answer: "What is Garden Helsinki (Helsinki Garden)?",
              source: "https://www.ts.fi/a/7036412"
            }
          ]
        }
      ],
      final: {
        category: "Hollywood for sale",
        month: 10, day: 6,
        clue: "Paramount Skydance paid $110 billion for this company, the home of Harry Potter and HBO.",
        answer: "What is Warner Bros. Discovery?",
        source: "https://www.nbcnews.com/business/media/paramount-warner-bros-skydance-closes-rcna601833"
      }
    }
  ]
};
