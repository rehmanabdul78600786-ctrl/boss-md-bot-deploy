const {
  cmd
} = require("../command");
const fetch = require("node-fetch");
const axios = require('axios');

// ==================== QUIZ DATABASE ====================
const quizDatabase = [
    // 🌍 GENERAL KNOWLEDGE
    { id: 1, question: "🌍 Zamane ki sab se pehli cheez kya hai?", answer: "Allah" },
    { id: 2, question: "🧠 Insani dimaag kitne percent pani se bana hai?", answer: "75%" },
    { id: 3, question: "🦠 Coronavirus kis saal aaya tha?", answer: "2019" },
    { id: 4, question: "📞 Telephone kis ne invent kiya?", answer: "Alexander Graham Bell" },
    { id: 5, question: "💡 Bulb kis ne banaya?", answer: "Thomas Edison" },
    { id: 6, question: "✈️ Hawa se bhari cheez urti hai, woh kya?", answer: "Gubbara" },
    { id: 7, question: "🌞 Suraj se sab se qareeb planet kaunsa hai?", answer: "Mercury" },
    { id: 8, question: "🌕 Chand par insan kab utra?", answer: "1969" },
    { id: 9, question: "🏆 Olympics game kitne saal baad hoti hai?", answer: "4 saal" },
    { id: 10, question: "🎬 Hollywood ka matlab kya hai?", answer: "Hollywood" },
    
    // 🇵🇰 PAKISTAN ZINDABAD
    { id: 11, question: "🇵🇰 Pakistan ka national animal kaunsa hai?", answer: "Markhor" },
    { id: 12, question: "🦅 Pakistan ka national bird kaunsa hai?", answer: "Chakor" },
    { id: 13, question: "🌺 Pakistan ka national flower kaunsa hai?", answer: "Jasmine" },
    { id: 14, question: "🏏 Pakistan ka national sport kaunsa hai?", answer: "Hockey" },
    { id: 15, question: "🗣️ Pakistan ki national language kaunsi hai?", answer: "Urdu" },
    { id: 16, question: "🏔️ Pakistan ki sab se unchi peak kaunsa hai?", answer: "K2" },
    { id: 17, question: "🌊 Pakistan ka sab se bara city kaunsa hai?", answer: "Karachi" },
    { id: 18, question: "👑 Pakistan ke founder kaun hain?", answer: "Quaid-e-Azam" },
    { id: 19, question: "📜 Pakistan ka national poet kaun hai?", answer: "Allama Iqbal" },
    { id: 20, question: "🕌 Pakistan ki national mosque kaunsa hai?", answer: "Faisal Mosque" },
    
    // 🔬 SCIENCE & TECHNOLOGY
    { id: 21, question: "🧬 DNA ka full form kya hai?", answer: "Deoxyribonucleic Acid" },
    { id: 22, question: "⚡ Bijli kis ki wajah se aati hai?", answer: "Electron" },
    { id: 23, question: "🧪 Pani ka chemical formula kya hai?", answer: "H2O" },
    { id: 24, question: "🫀 Insaan ke dil mein kitne chamber hote hain?", answer: "4" },
    { id: 25, question: "🦴 Insaan ke body mein kitni haddiyan hain?", answer: "206" },
    { id: 26, question: "💻 CPU ka full form kya hai?", answer: "Central Processing Unit" },
    { id: 27, question: "📱 Android kis company ne banaya?", answer: "Google" },
    { id: 28, question: "🔬 Science ki woh branch jisme plants ka study hota hai?", answer: "Botany" },
    { id: 29, question: "🧲 Jo cheez magnet ko attract karti hai?", answer: "Iron" },
    { id: 30, question: "🌡️ Pani 100°C par kya ban jata hai?", answer: "Bhaap" },
    
    // 🎬 ENTERTAINMENT
    { id: 31, question: "🎵 'Dil Dil Pakistan' kis band ka song hai?", answer: "Vital Signs" },
    { id: 32, question: "🎭 Atif Aslam kis field mein famous hain?", answer: "Singing" },
    { id: 33, question: "📺 'Bulbulay' mein 'Khoobsurat' ka role kisne kiya?", answer: "Nabeel" },
    { id: 34, question: "🎮 Free Fire game mein 'DJ Alok' ki price kitni hai?", answer: "599 diamonds" },
    { id: 35, question: "🎬 'Tareekh pe tareekh' ye dialogue kis movie ka hai?", answer: "Damini" },
    { id: 36, question: "🎤 'Coke Studio Pakistan' kis channel par aata hai?", answer: "YouTube" },
    { id: 37, question: "📱 TikTok pe sab se zyada followers kis ke hain?", answer: "Khaby Lame" },
    { id: 38, question: "🎭 'Monal' Lahore kahan par hai?", answer: "Mall Road" },
    { id: 39, question: "🍛 Biryani kis cheez se banti hai?", answer: "Chawal" },
    { id: 40, question: "☕ Chai ke saath sab se achi cheez?", answer: "Biscuit" },
    
    // 📚 MATH & PUZZLES
    { id: 41, question: "🔢 2+2÷2 barabar kya hai?", answer: "3" },
    { id: 42, question: "🧩 5 din mein 5 billi 5 chuhe pakarti hain, to 100 din mein 100 chuhe pakarne ke liye kitni billiyan chahiye?", answer: "5" },
    { id: 43, question: "📐 Circle ka area ka formula kya hai?", answer: "πr²" },
    { id: 44, question: "📏 1 foot mein kitne inches hote hain?", answer: "12" },
    { id: 45, question: "⚖️ 1 kilogram mein kitne gram?", answer: "1000" },
    { id: 46, question: "🕐 1 minute mein kitne seconds?", answer: "60" },
    { id: 47, question: "📅 1 saal mein kitne din (leap year nahi)?", answer: "365" },
    { id: 48, question: "🔢 0 se 9 tak total kitne numbers hain?", answer: "10" },
    { id: 49, question: "🧮 111111111 × 111111111 = ?", answer: "12345678987654321" },
    { id: 50, question: "🎲 Dice pe opposite faces ka total kitna hota hai?", answer: "7" },
    
    // 🌟 RIDDLES (PAHELIYAN)
    { id: 51, question: "🗣️ Aisi kaunsi cheez hai jo baarish mein bheegi nahi?", answer: "Pani" },
    { id: 52, question: "✋ Aisa kaunsa haath hai jo dikhta nahi?", answer: "Hathodi" },
    { id: 53, question: "🚗 Aisi kaunsi gaadi hai jo parking mein khadi nahi hoti?", answer: "Train" },
    { id: 54, question: "🍌 Aisa kaunsa fruit hai jiska naam 'E' se shuru hota hai aur 'E' pe khatam?", answer: "Egg" },
    { id: 55, question: "👁️ Aisi kaunsi cheez hai jiski aankhein hain lekin dekh nahi sakti?", answer: "Aalu" },
    { id: 56, question: "🌲 Aisa kaunsa darakht hai jo paani mein ugta hai?", answer: "Nariyal" },
    { id: 57, question: "🦷 Aisa kaunsa jaanwar hai jiske 3 dil hote hain?", answer: "Octopus" },
    { id: 58, question: "🕷️ Makri ko English mein kya kehte hain?", answer: "Spider" },
    { id: 59, question: "🐄 Jo cheez doodh deti hai lekin gaay nahi?", answer: "Bakri" },
    { id: 60, question: "🕰️ Aisi kaunsi cheez hai jo kabhi wapas nahi aati?", answer: "Waqt" },
    
    // 🎓 ISLAMIC KNOWLEDGE
    { id: 61, question: "🕋 Islam ke kitne arkan hain?", answer: "5" },
    { id: 62, question: "📖 Quran mein kitne surah hain?", answer: "114" },
    { id: 63, question: "🕌 Sab se pehli masjid kaunsa hai?", answer: "Quba" },
    { id: 64, question: "🤲 Rozana kitni namazein farz hain?", answer: "5" },
    { id: 65, question: "💰 Zakat ka nisab kitna hai?", answer: "7.5 tola sona" },
    { id: 66, question: "🌙 Ramzan ka aakhri ashra kya kehlata hai?", answer: "Najaat" },
    { id: 67, question: "🕋 Hajj kab farz hua?", answer: "9 Hijri" },
    { id: 68, question: "👳‍♂️ Khana e Kabba mein har saal jo ghilaaf lagta hai uska naam?", answer: "Kiswa" },
    { id: 69, question: "📿 Tasbeeh mein kitne daane hote hain?", answer: "99" },
    { id: 70, question: "🤲 Jumma ka din haftay ka kaunsa din hai?", answer: "6" },
    
    // 🏏 CRICKET MANIA
    { id: 71, question: "🏏 Cricket mein kitne players hote hain?", answer: "11" },
    { id: 72, question: "🏆 Pakistan ne World Cup kab jeeta?", answer: "1992" },
    { id: 73, question: "🐐 'Boom Boom' kis cricketer ka nickname hai?", answer: "Afridi" },
    { id: 74, question: "🎯 Babar Azam kaunsi team ke captain hain?", answer: "Pakistan" },
    { id: 75, question: "🏏 100 century kisne banaye?", answer: "Sachin" },
    { id: 76, question: "⚡ Shaheen Afridi kaunsi ball se wicket leta hai?", answer: "Yorker" },
    { id: 77, question: "🏟️ Gaddafi Stadium kis sheher mein hai?", answer: "Lahore" },
    { id: 78, question: "🦁 'Lion of Lahore' kisay kehte hain?", answer: "Imran Khan" },
    { id: 79, question: "🎮 T20 cricket mein kitne overs hote hain?", answer: "20" },
    { id: 80, question: "🥇 Asia Cup 2024 kaun jeeta?", answer: "India" },
    
    // 💡 TRIVIA
    { id: 81, question: "🐱 Billi kitne saal tak jeeti hai?", answer: "15-20 saal" },
    { id: 82, question: "🐕 Kutta thand mein kyun kaanpata hai?", answer: "Garmi ke liye" },
    { id: 83, question: "🐝 Shehad ki makhi kitne pankh rakhti hai?", answer: "4" },
    { id: 84, question: "🐘 Hathi kitne saal tak jeeta hai?", answer: "60-70 saal" },
    { id: 85, question: "🦒 Ziraff ki gardan mein kitni haddiyan hain?", answer: "7" },
    { id: 86, question: "🐧 Penguin sirf kahan rehta hai?", answer: "South Pole" },
    { id: 87, question: "🐫 Oont pani kitne din tak piye baghair reh sakta hai?", answer: "7 din" },
    { id: 88, question: "🦎 Girgit rang kyun badalta hai?", answer: "Protection" },
    { id: 89, question: "🐜 Cheenti kitni weight utha sakti hai?", answer: "50 times" },
    { id: 90, question: "🦋 Butterfly kitne din jeeta hai?", answer: "15-20 din" },
    
    // 🎮 GAMING ZONE
    { id: 91, question: "🎮 PUBG mein 'Groza' kaunsi gun hai?", answer: "AR" },
    { id: 92, question: "⚔️ Free Fire mein 'DJ Alok' ki special ability kya hai?", answer: "Healing" },
    { id: 93, question: "🎯 Minecraft mein diamond kis level pe milta hai?", answer: "12" },
    { id: 94, question: "👾 Among Us mein impostor kitne hote hain?", answer: "1-3" },
    { id: 95, question: "🏹 GTA V ka main character kaun hai?", answer: "Michael" },
    { id: 96, question: "🎰 Casino mein 'Jackpot' ka matlab kya hai?", answer: "Bada inaam" },
    { id: 97, question: "🎮 Roblox ka founder kaun hai?", answer: "David Baszucki" },
    { id: 98, question: "🕹️ PlayStation 5 kab aaya?", answer: "2020" },
    { id: 99, question: "📱 Mobile Gaming mein sab se famous game?", answer: "Free Fire" },
    { id: 100, question: "💀 'Battle Royale' mein aakhri jeetne wala kya kehlata hai?", answer: "Winner Winner Chicken Dinner" }
];

// Active quiz sessions store
const activeQuizzes = new Map();
const userScores = new Map(); // Permanent scores for leaderboard

// ==================== MAIN QUIZ COMMAND ====================
cmd({
    pattern: "quiz",
    alias: ["q", "ques", "question", "sawal", "puzzle", "paheli", "gk"],
    react: "🎮",
    desc: "🎯 Mast Quiz Khelo aur Jeeto!",
    category: "fun",
    use: ".quiz [start/stop/next/help] ya koi bhi sawal poocho",
    filename: __filename
}, async (conn, mek, m, { from, args, reply, isGroup, sender }) => {
    try {
        const userId = isGroup ? `${from}_${sender}` : sender;
        const userNumber = sender.split('@')[0];
        const query = args.join(" ").toLowerCase().trim();
        
        // ⭐ HELP COMMAND
        if (query === "help" || query === "?" || query === "میرا مدد") {
            const helpText = `╔══════════════════╗
║   🎮 *QUIZ MASTER*   ║
╚══════════════════╝

╔══════════════════╗
║  📌 *COMMANDS*    ║
╠══════════════════╣
║ 🟢 *.quiz start*  ║
║    - Naya quiz shuru karo ║
║ 🟡 *.quiz next*   ║
║    - Agla sawal ║
║ 🔴 *.quiz stop*   ║
║    - Quiz khatam karo ║
║ 🏆 *.quiz score*  ║
║    - Apna score dekho ║
║ 📊 *.quiz top*    ║
║    - Top players dekho ║
║ 🎲 *.quiz random* ║
║    - Koi bhi random sawal ║
╚══════════════════╝

╔══════════════════╗
║  🎯 *DIRECT SAWAL* ║
╠══════════════════╣
║ Koi bhi sawal likho ║
║ jawab mil jayega! ║
║ Jaise: ║
║ 👉 "Pakistan ka darakht?" ║
║ 👉 "Pani ka formula?" ║
║ 👉 "Atif Aslam ka profession?" ║
╚══════════════════╝

╔══════════════════╗
║  ✨ *FEATURES*    ║
╠══════════════════╣
║ ✅ 100+ Questions ║
║ ✅ Urdu/Hinglish ║
║ ✅ Direct Answers ║
║ ✅ Score System ║
║ ✅ Emoji Support ║
╚══════════════════╝

> © 𝐁𝐎𝐒𝐒-𝐌𝐃 QUIZ 🎮`;
            
            return await conn.sendMessage(from, { 
                text: helpText,
                contextInfo: {
                    externalAdReply: {
                        title: "🎮 QUIZ COMMANDS",
                        body: "Mazeed maza aayega!",
                        thumbnailUrl: "https://i.imgur.com/quiz.png",
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            }, { quoted: mek });
        }
        
        // 🏆 SCORE CHECK
        if (query === "score" || query === "میرا سکور") {
            let score = userScores.get(userNumber) || 0;
            return reply(`🏆 *Your Score:* ${score} points\n\nKeep playing to earn more! 🎯`);
        }
        
        // 📊 TOP PLAYERS
        if (query === "top" || query === "leaderboard" || query === "بہترین") {
            if (userScores.size === 0) {
                return reply("📭 Koi score nahi hai abhi tak! Pehle quiz khelo 🎮");
            }
            
            const sorted = [...userScores.entries()]
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10);
            
            let topText = "╔══════════════════╗\n";
            topText += "║  🏆 *TOP PLAYERS*  ║\n";
            topText += "╚══════════════════╝\n\n";
            
            for (let i = 0; i < sorted.length; i++) {
                const [user, score] = sorted[i];
                const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "🎯";
                topText += `${medal} *${i+1}.* ${user}  —  ${score} pts\n`;
            }
            
            topText += `\n> 🎮 Total Players: ${userScores.size}`;
            
            return await conn.sendMessage(from, { 
                text: topText,
                contextInfo: {
                    externalAdReply: {
                        title: "🏆 LEADERBOARD",
                        body: "Top 10 Players",
                        thumbnailUrl: "https://i.imgur.com/trophy.png",
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            }, { quoted: mek });
        }
        
        // 🎲 RANDOM QUESTION
        if (query === "random" || query === "koi bhi") {
            const randomQ = quizDatabase[Math.floor(Math.random() * quizDatabase.length)];
            
            const randomMsg = `╔══════════════════╗
║  🎲 *RANDOM SAWAL*  ║
╚══════════════════╝

❓ *${randomQ.question}*

💡 Jawab janne ke liye:
   .quiz answer ${randomQ.id}

> 🤔 Socho aur phir dekhlo!`;
            
            return reply(randomMsg);
        }
        
        // ✅ ANSWER BY QUESTION ID
        if (query.startsWith("answer ")) {
            const id = parseInt(query.split(" ")[1]);
            if (!id) return reply("❌ Sahi format: .quiz answer <id>");
            
            const question = quizDatabase.find(q => q.id === id);
            if (!question) return reply("❌ Yeh ID exist nahi karti!");
            
            return reply(`✅ *Jawab:* ${question.answer}`);
        }
        
        // 🎮 START QUIZ
        if (query === "start" || query === "shuru" || query === "") {
            // Check if quiz already running
            if (activeQuizzes.has(userId)) {
                return reply("⚠️ Pehle se ek quiz chal raha hai!\nUse *.quiz stop* khatam karne ke liye ya *.quiz next* agle sawal ke liye.");
            }
            
            // Select random question
            const randomIndex = Math.floor(Math.random() * quizDatabase.length);
            const question = quizDatabase[randomIndex];
            
            // Create quiz session
            const quizSession = {
                question: question,
                currentId: question.id,
                score: 0,
                startTime: Date.now(),
                answered: false,
                userNumber: userNumber
            };
            
            activeQuizzes.set(userId, quizSession);
            
            // Send question with buttons
            const buttons = [
                { buttonId: `quiz_show_answer_${question.id}`, buttonText: { displayText: "🔍 DEKHO JAWAB" }, type: 1 },
                { buttonId: `quiz_next_${question.id}`, buttonText: { displayText: "⏭️ AGLA SAWAL" }, type: 1 },
                { buttonId: `quiz_stop_${question.id}`, buttonText: { displayText: "⏹️ END QUIZ" }, type: 1 }
            ];
            
            const buttonMessage = {
                text: `╔══════════════════╗
║  🎮 *QUIZ TIME* 🎮  ║
╚══════════════════╝

❓ *${question.question}*

⏳ *Time:* 60 seconds
💰 *Points:* 10 points
🎯 *Hint:* Soch samajh kar jawab do!

⬇️ *Apna jawab likho* ⬇️`,
                footer: `👤 Player: ${userNumber} | 🏆 Score: 0`,
                buttons: buttons,
                headerType: 1
            };
            
            await conn.sendMessage(from, buttonMessage, { quoted: mek });
            
            // Set timeout for answer (60 seconds)
            setTimeout(() => {
                if (activeQuizzes.has(userId)) {
                    const session = activeQuizzes.get(userId);
                    if (!session.answered && session.currentId === question.id) {
                        conn.sendMessage(from, { 
                            text: `⏰ *TIME UP!*\n\n✅ Sahi jawab tha: *${question.answer}*\n\n🎮 Dobara khelo: *.quiz start*` 
                        }, { quoted: mek });
                        activeQuizzes.delete(userId);
                    }
                }
            }, 60000);
            
            return;
        }
        
        // ⏭️ NEXT QUESTION
        if (query === "next" || query === "agla") {
            if (!activeQuizzes.has(userId)) {
                return reply("❌ Koi active quiz nahi hai!\nPehle *.quiz start* se naya quiz shuru karo.");
            }
            
            const session = activeQuizzes.get(userId);
            
            // Select random question
            const randomIndex = Math.floor(Math.random() * quizDatabase.length);
            const question = quizDatabase[randomIndex];
            
            // Update session
            session.question = question;
            session.currentId = question.id;
            session.answered = false;
            session.startTime = Date.now();
            
            // Send new question
            const buttons = [
                { buttonId: `quiz_show_answer_${question.id}`, buttonText: { displayText: "🔍 DEKHO JAWAB" }, type: 1 },
                { buttonId: `quiz_next_${question.id}`, buttonText: { displayText: "⏭️ AGLA SAWAL" }, type: 1 },
                { buttonId: `quiz_stop_${question.id}`, buttonText: { displayText: "⏹️ END QUIZ" }, type: 1 }
            ];
            
            const buttonMessage = {
                text: `╔══════════════════╗
║  ⏭️ *AGLA SAWAL* ⏭️  ║
╚══════════════════╝

❓ *${question.question}*

⏳ *Time:* 60 seconds
💰 *Points:* 10 points

⬇️ *Apna jawab likho* ⬇️`,
                footer: `👤 Player: ${session.userNumber} | 🏆 Score: ${session.score}`,
                buttons: buttons,
                headerType: 1
            };
            
            await conn.sendMessage(from, buttonMessage, { quoted: mek });
            
            // Set timeout
            setTimeout(() => {
                if (activeQuizzes.has(userId)) {
                    const currentSession = activeQuizzes.get(userId);
                    if (!currentSession.answered && currentSession.currentId === question.id) {
                        conn.sendMessage(from, { 
                            text: `⏰ *TIME UP!*\n\n✅ Sahi jawab tha: *${question.answer}*\n\nTumhara score: *${currentSession.score}*\n\nAgle sawal ke liye *.quiz next*` 
                        }, { quoted: mek });
                        currentSession.answered = true;
                    }
                }
            }, 60000);
            
            return;
        }
        
        // ⏹️ STOP QUIZ
        if (query === "stop" || query === "band" || query === "khatam") {
            if (!activeQuizzes.has(userId)) {
                return reply("❌ Koi active quiz nahi hai!");
            }
            
            const session = activeQuizzes.get(userId);
            const score = session.score;
            
            // Add to permanent score
            const currentScore = userScores.get(userNumber) || 0;
            userScores.set(userNumber, currentScore + score);
            
            activeQuizzes.delete(userId);
            
            return reply(`✅ *QUIZ END!*\n\n🏆 *Tumhara final score:* ${score} points\n\n🎮 Dobara khelo: *.quiz start*`);
        }
        
        // 🔍 SHOW ANSWER (via button)
        if (query.startsWith("show")) {
            const id = parseInt(query.split(" ")[1]);
            if (!id) return;
            
            const question = quizDatabase.find(q => q.id === id);
            if (question) {
                return reply(`🔍 *JAWAB:* ${question.answer}`);
            }
        }
        
        // ==================== DIRECT QUESTION ANSWER ====================
        // Agar user ne koi sawal poocha hai (na ke command)
        if (query.length > 3 && !query.startsWith(".") && !query.startsWith("!")) {
            
            await conn.sendMessage(from, { react: { text: "🔍", key: m.key } });
            
            // Search for answer in database
            let found = null;
            let bestMatch = null;
            let highestScore = 0;
            
            for (const q of quizDatabase) {
                // Exact match
                if (q.question.toLowerCase().includes(query) || query.includes(q.question.toLowerCase().substring(0, 10))) {
                    found = q;
                    break;
                }
                
                // Word match scoring
                const words = query.split(" ");
                let score = 0;
                for (const word of words) {
                    if (word.length < 3) continue;
                    if (q.question.toLowerCase().includes(word)) {
                        score += 5;
                    }
                    if (q.answer.toLowerCase().includes(word)) {
                        score += 2;
                    }
                }
                
                if (score > highestScore) {
                    highestScore = score;
                    bestMatch = q;
                }
            }
            
            const result = found || (highestScore > 5 ? bestMatch : null);
            
            if (result) {
                // Also check if it's from active quiz
                let isActiveQuiz = false;
                if (activeQuizzes.has(userId)) {
                    const session = activeQuizzes.get(userId);
                    if (!session.answered && session.currentId === result.id) {
                        isActiveQuiz = true;
                        
                        // Mark as answered
                        session.answered = true;
                        session.score += 10;
                        
                        // Add to permanent score
                        const currentScore = userScores.get(userNumber) || 0;
                        userScores.set(userNumber, currentScore + 10);
                        
                        // Send correct answer with score update
                        await conn.sendMessage(from, { 
                            text: `╔══════════════════╗
║  ✅ *BILKUL SAHI!*  ║
╚══════════════════╝

✨ *Jawab:* ${result.answer}

🏆 *Score:* ${session.score} (+10 points)

⏭️ Agle sawal ke liye: *.quiz next*
⏹️ Khatam karne ke liye: *.quiz stop*`,
                            contextInfo: {
                                externalAdReply: {
                                    title: "🎯 CORRECT!",
                                    body: "Shabash!",
                                    thumbnailUrl: "https://i.imgur.com/correct.png",
                                    mediaType: 1,
                                    renderLargerThumbnail: true
                                }
                            }
                        }, { quoted: mek });
                        
                        await conn.sendMessage(from, { react: { text: "🎉", key: m.key } });
                        return;
                    }
                }
                
                if (!isActiveQuiz) {
                    // Normal answer
                    const answerMsg = `╔══════════════════╗
║  🔍 *JAWAB MILA*  ║
╚══════════════════╝

❓ *Sawal:* ${result.question}
✅ *Jawab:* ${result.answer}

> 🤓 Koi aur sawal poocho!`;
                    
                    await conn.sendMessage(from, { 
                        text: answerMsg,
                        contextInfo: {
                            externalAdReply: {
                                title: "📚 KNOWLEDGE BASE",
                                body: "Sawal - Jawab",
                                thumbnailUrl: "https://i.imgur.com/book.png",
                                mediaType: 1,
                                renderLargerThumbnail: true
                            }
                        }
                    }, { quoted: mek });
                    
                    await conn.sendMessage(from, { react: { text: "✅", key: m.key } });
                    return;
                }
            } else {
                // No match found
                await conn.sendMessage(from, { 
                    text: `😕 *Sorry!* Yeh sawal mere database mein nahi hai.\n\n💡 Lekin tum *.quiz start* karke naye sawal khel sakte ho!`,
                    contextInfo: {
                        externalAdReply: {
                            title: "😅 NOT FOUND",
                            body: "Koi aur sawal poocho",
                            thumbnailUrl: "https://i.imgur.com/notfound.png",
                            mediaType: 1,
                            renderLargerThumbnail: true
                        }
                    }
                }, { quoted: mek });
                
                await conn.sendMessage(from, { react: { text: "❓", key: m.key } });
                return;
            }
        }
        
        // Default response for invalid commands
        reply(`❓ *Samajh nahi aaya!*\n\n📌 *.quiz help* likho commands dekhne ke liye.`);
        
    } catch (err) {
        console.error("QUIZ ERROR:", err);
        reply("❌ Error aagaya! Baad mein try karo.");
        await conn.sendMessage(from, { react: { text: "❌", key: m.key } });
    }
});

// ==================== BUTTON HANDLER ====================
cmd({
    pattern: "quiz_",
    dontAddCommandList: true,
    fromMe: false
}, async (conn, mek, m, { from, isGroup, sender, reply }) => {
    try {
        const buttonData = m.body || "";
        const userId = isGroup ? `${from}_${sender}` : sender;
        const userNumber = sender.split('@')[0];
        
        // Show answer button
        if (buttonData.includes("quiz_show_answer_")) {
            const id = parseInt(buttonData.split("_")[3]);
            const question = quizDatabase.find(q => q.id === id);
            
            if (question) {
                await conn.sendMessage(from, { 
                    text: `🔍 *JAWAB:* ${question.answer}\n\n📌 Agla sawal: *.quiz next*`,
                    contextInfo: {
                        externalAdReply: {
                            title: "📖 ANSWER",
                            body: question.answer,
                            mediaType: 1,
                            renderLargerThumbnail: true
                        }
                    }
                }, { quoted: mek });
            }
        }
        
        // Next question button
        else if (buttonData.includes("quiz_next_")) {
            if (!activeQuizzes.has(userId)) {
                return reply("❌ Koi active quiz nahi hai!");
            }
            
            const session = activeQuizzes.get(userId);
            
            // Select random question
            const randomIndex = Math.floor(Math.random() * quizDatabase.length);
            const question = quizDatabase[randomIndex];
            
            // Update session
            session.question = question;
            session.currentId = question.id;
            session.answered = false;
            session.startTime = Date.now();
            
            // Send new question
            const buttons = [
                { buttonId: `quiz_show_answer_${question.id}`, buttonText: { displayText: "🔍 DEKHO JAWAB" }, type: 1 },
                { buttonId: `quiz_next_${question.id}`, buttonText: { displayText: "⏭️ AGLA SAWAL" }, type: 1 },
                { buttonId: `quiz_stop_${question.id}`, buttonText: { displayText: "⏹️ END QUIZ" }, type: 1 }
            ];
            
            const buttonMessage = {
                text: `╔══════════════════╗
║  ⏭️ *AGLA SAWAL* ⏭️  ║
╚══════════════════╝

❓ *${question.question}*

⏳ *Time:* 60 seconds

⬇️ *Apna jawab likho* ⬇️`,
                footer: `👤 Player: ${session.userNumber} | 🏆 Score: ${session.score}`,
                buttons: buttons,
                headerType: 1
            };
            
            await conn.sendMessage(from, buttonMessage, { quoted: mek });
            
            // Set timeout
            setTimeout(() => {
                if (activeQuizzes.has(userId)) {
                    const currentSession = activeQuizzes.get(userId);
                    if (!currentSession.answered && currentSession.currentId === question.id) {
                        conn.sendMessage(from, { 
                            text: `⏰ *TIME UP!*\n\n✅ Sahi jawab tha: *${question.answer}*\n\nTumhara score: *${currentSession.score}*` 
                        }, { quoted: mek });
                        currentSession.answered = true;
                    }
                }
            }, 60000);
        }
        
        // Stop quiz button
        else if (buttonData.includes("quiz_stop_")) {
            if (!activeQuizzes.has(userId)) {
                return reply("❌ Koi active quiz nahi hai!");
            }
            
            const session = activeQuizzes.get(userId);
            const score = session.score;
            
            // Add to permanent score
            const currentScore = userScores.get(userNumber) || 0;
            userScores.set(userNumber, currentScore + score);
            
            activeQuizzes.delete(userId);
            
            await conn.sendMessage(from, { 
                text: `✅ *QUIZ END!*\n\n🏆 *Final Score:* ${score} points\n\n🎮 Dobara khelo: *.quiz start*`,
                contextInfo: {
                    externalAdReply: {
                        title: "🎮 GAME OVER",
                        body: `Score: ${score}`,
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            }, { quoted: mek });
        }
        
    } catch (err) {
        console.error("BUTTON ERROR:", err);
    }
});
