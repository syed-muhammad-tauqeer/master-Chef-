function longnavbar() {
    document.getElementById("shortnavbar").classList.add("d-none");
    document.getElementById("longnavbar").classList.remove("d-none");
    document.getElementById("navbar").classList.remove("short_navbar");
    document.getElementById("navbar").classList.add("long-navbar");
}

function shortnavbar() {
    document.getElementById("shortnavbar").classList.remove("d-none");
    document.getElementById("longnavbar").classList.add("d-none");
    document.getElementById("navbar").classList.add("short_navbar");
    document.getElementById("navbar").classList.remove("long-navbar");
}

////////////////////// Send Message And Display Meassage /////////////////////////////
let voice;
let aiResponses = [];  

async function send() {
    const tempbox = document.getElementById("teampray_box");
    if (tempbox) tempbox.classList.add("d-none");

    const textget = document.getElementById("search").value;
    if (!textget.trim()) return;

    const chat_con = document.getElementById("chat-container");

    // ----------- User Message -----------
    const userbox = document.createElement("div");
    userbox.classList.add("user", "message");

    if (textget.length > 100) {
        const shortText = textget.substring(0, 100) + "...";
        const fullText = textget;

        const spanElement = document.createElement("span");
        spanElement.innerText = shortText;

        const showMoreBtn = document.createElement("a");
        showMoreBtn.href = "#";
        showMoreBtn.classList.add("show-more");
        showMoreBtn.innerText = "Show more";

        showMoreBtn.addEventListener("click", (event) => {
            event.preventDefault();
            spanElement.innerText = fullText;
            showMoreBtn.style.display = "none";
        });

        userbox.appendChild(spanElement);
        userbox.appendChild(showMoreBtn);
    } else {
        userbox.innerText = textget;
    }

    chat_con.appendChild(userbox);
    document.getElementById("search").value = "";

    // ----------- AI Placeholder -----------
    const aibox = document.createElement("div");
    aibox.classList.add("ai", "message");
    aibox.innerText = "Thinking... 🤔";
    chat_con.appendChild(aibox);

    try {
        const gemini_api_key = "AIzaSyADdbwunvicyXAHG5TDBHMXM_FaNXGbAhA";

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-goog-api-key": gemini_api_key,
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                {
                                    text: `You are Master Chef AI. Give only recipe related answers in English: ${textget}`,
                                },
                            ],
                        },
                    ],
                }),
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            console.error("API Error Response:", errorData);
            aibox.innerText = `❌ API se error: ${errorData.error.message}`;
            return;
        }

        const data = await response.json();
        aibox.innerHTML = "";

        if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts[0].text) {
            const responseText = data.candidates[0].content.parts[0].text;

            aiResponses.push(responseText);

            const responseTextSpan = document.createElement("span");
            responseTextSpan.innerText = responseText;
            aibox.appendChild(responseTextSpan);

            // ------- Actions (Like, Copy, Voice) -------
            const actions = document.createElement("div");
            actions.classList.add("actions");

            // ❤️ Like
            const likeBtn = document.createElement("button");
            likeBtn.innerHTML = "🤍";
            likeBtn.classList.add("like-btn");
            likeBtn.addEventListener("click", () => {
                likeBtn.classList.toggle("liked");
                likeBtn.innerHTML = likeBtn.classList.contains("liked") ? "❤️" : "🤍";
            });

            // 📋 Copy
            const copyBtn = document.createElement("button");
            copyBtn.innerHTML = "📋";
            copyBtn.addEventListener("click", async () => {
                await navigator.clipboard.writeText(responseText);
                showToast("✅ Copied!");
            });

            // 🔊 Voice
            const voiceBtn = document.createElement("button");
            voiceBtn.innerHTML = "🔊";
            voiceBtn.addEventListener("click", () => {
                if (voice && speechSynthesis.speaking) {
                    speechSynthesis.cancel();
                    voice = null;
                    voiceBtn.innerHTML = "🔊";
                } else {
                    voice = new SpeechSynthesisUtterance(responseText);
                    speechSynthesis.speak(voice);
                    voiceBtn.innerHTML = "⏹️";
                    voice.onend = () => {
                        voiceBtn.innerHTML = "🔊";
                        voice = null;
                    };
                }
            });

            actions.appendChild(likeBtn);
            actions.appendChild(copyBtn);
            actions.appendChild(voiceBtn);

            aibox.appendChild(actions);

        } else {
            console.error("No candidates in response:", data);
            aibox.innerText = "⚠️ Sorry, AI did not return any response.";
        }
    } catch (err) {
        console.error("API call failed:", err);
        aibox.innerText = "❌ Failed to connect to AI. Please check your network.";
    }
}

// ✅ Toast function (for copy msg)
function showToast(msg) {
    let toast = document.createElement("div");
    toast.className = "toast-msg";
    toast.innerText = msg;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("show");
    }, 10);

    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// ✅ Enter key ka fix
document.getElementById("search").addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    send();
  }
});

// ✅ New Chat
function newchat() {
    document.getElementById("chat-container").innerHTML = "";
    const tempbox = document.getElementById("teampray_box");
    tempbox.classList.remove("d-none");
    document.getElementById("search_chat_box").classList.add("d-none");
}


// Enter key ka fix
document.getElementById("search").addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    event.preventDefault(); // Page reload rokne ke liye
    send();
  }
});

/////////////////////////////////// new chat ////////////////////////////////
function newchat() {
    const chat_con = (document.getElementById("chat-container").innerHTML = "");
    const tempbox = document.getElementById("teampray_box");
    tempbox.classList.remove("d-none");
    document.getElementById("search_chat_box").classList.add("d-none");
}

/////////////////////////////// search Chat ///////////////////////////
function closeBox() {
    const box = document.getElementById("search_chat_box");
    box.classList.remove("showBox");
    box.classList.add("hideBox");
    setTimeout(() => {
        box.classList.add("d-none");
    }, 500);
}

function shearchchat() {
    const box = document.getElementById("search_chat_box");
    const tempbox = document.getElementById("teampray_box");

    box.classList.remove("d-none", "hideBox");
    void box.offsetWidth;
    box.classList.add("showBox");

    tempbox.classList.add("d-none");
}

function filterChats(event) {
    let input = document.getElementById("searchInput").value.toLowerCase();
    let chats = document.querySelectorAll("#chatList .chat");

    chats.forEach(chat => {
        let text = chat.textContent.toLowerCase();
        chat.style.display = text.includes(input) ? "block" : "none";
    });
}

// Get the button and the pop-up elements
const openPopupBtn = document.getElementById('open-popup-btn');
const closePopupBtn = document.getElementById('close-popup-btn');
const popupContainer = document.getElementById('popup-container');

// Function to open the pop-up
function openPopup() {
    popupContainer.classList.add('show');
}

// Function to close the pop-up
function closePopup() {
    popupContainer.classList.remove('show');
}

// Event listeners for the buttons
if (openPopupBtn) openPopupBtn.addEventListener('click', openPopup);
if (closePopupBtn) closePopupBtn.addEventListener('click', closePopup);

// Close the pop-up if the user clicks outside of the content
window.addEventListener('click', (event) => {
    if (event.target === popupContainer) {
        closePopup();
    }
});

/////////////////////////////////Hub Area Codes ////////////////////////////////////////////////
function Hubarea() {
    let Hubarea = document.getElementById("HubArea");
    Hubarea.classList.add("fadein");
    Hubarea.classList.remove("d-none");
}

function exit() {
    let Hubarea = document.getElementById("HubArea");
    Hubarea.classList.remove("fadein");
    Hubarea.classList.add("d-none");
}

///////////////////  Recipe Hub Genertae recipe ////////////////////
function img1() {
    const tempbox = document.getElementById("teampray_box");
    if (tempbox) {
        tempbox.classList.add("d-none");
    }

    if (typeof exit === "function") {
        exit();
    } else {
        console.warn("exit() function is not defined.");
    }

    const con = document.getElementById("chat-container");
    if (con) {
        const img = document.createElement("img");
        img.src = "../Pics/1.png";
        img.classList.add("message", "imgupload");
        con.appendChild(img);

        const user = document.createElement("div");
        user.classList.add("message", "user");
        user.textContent = "What are the essential steps and tips for cooking a perfect Biryani from the MasterChef AI website?";
        user.style.marginRight = "20px";
        con.appendChild(user);

        const ai = document.createElement("div");
        ai.classList.add("message", "ai");
        const replay = `
            <h1>🍗 Chicken Biryani Recipe – Full Guide</h1>
            <p><strong>Serves:</strong> 4-6 people</p>
            <p><strong>Cooking Time:</strong> 1.5 – 2 hours</p>
            <p><strong>Spice Level:</strong> Medium (adjustable)</p>
            <hr>
            <h2>🛒 Ingredients</h2>
            <h3>🐔 For the Chicken Marinade:</h3>
            <ul>
                <li>Chicken (with bone, cut into medium pieces) – 1 kg</li>
                <li>Yogurt – 1 cup</li>
                <li>Ginger garlic paste – 2 tbsp</li>
                <li>Red chili powder – 2 tsp</li>
                <li>Turmeric powder – ½ tsp</li>
                <li>Garam masala – 1 tsp</li>
                <li>Salt – 1½ tsp (adjust to taste)</li>
                <li>Lemon juice – 2 tbsp</li>
                <li>Fresh coriander (chopped) – ½ cup</li>
                <li>Mint leaves (chopped) – ½ cup</li>
                <li>Green chilies (slit) – 3-4</li>
            </ul>
            <h3>🍚 For the Rice:</h3>
            <ul>
                <li>Basmati rice – 3 cups (soaked for 30 minutes)</li>
                <li>Water – 10 cups (for boiling)</li>
                <li>Salt – 1 tbsp</li>
                <li>Whole spices:
                    <ul>
                        <li>Bay leaves – 2</li>
                        <li>Green cardamom – 5</li>
                        <li>Cloves – 5</li>
                        <li>Cinnamon stick – 1 inch</li>
                        <li>Star anise – 1</li>
                        <li>Cumin seeds – 1 tsp</li>
                    </ul>
                </li>
            </ul>
            <h3>🧅 For the Biryani:</h3>
            <ul>
                <li>Onions (thinly sliced) – 3 large</li>
                <li>Tomatoes (chopped) – 2 medium</li>
                <li>Cooking oil – ½ cup</li>
                <li>Ghee (clarified butter) – 2 tbsp</li>
                <li>Saffron – a few strands soaked in 3 tbsp warm milk (optional)</li>
                <li>Rose water / Kewra water – 1 tsp (optional)</li>
                <li>Extra mint and coriander leaves</li>
            </ul>
            <hr>
            <h2>🔪 Step-by-Step Instructions</h2>
            <h3>1. Marinate the Chicken</h3>
            <p>In a large bowl, mix the chicken with all marinade ingredients. Cover and let it marinate for at least 1 hour (overnight is best for deeper flavor).</p>
            <h3>2. Prepare Fried Onions (Birista)</h3>
            <p>Heat oil in a deep pan. Add thinly sliced onions and fry on medium heat until golden brown and crispy. Drain on paper towels and set aside.</p>
            <h3>3. Cook the Chicken</h3>
            <p>In a large, heavy-bottomed pan or pot, heat 2-3 tbsp oil and 1 tbsp ghee. Add some of the fried onions and sauté chopped tomatoes until soft. Add the marinated chicken and cook on medium-high heat for 10 minutes. Cover and simmer on low heat for 20-25 minutes until chicken is cooked and gravy thickens. Set aside.</p>
            <h3>4. Boil the Rice</h3>
            <p>In a large pot, boil 10 cups of water with salt and whole spices. Add soaked and drained basmati rice. Cook until 70-80% done (the grain should break with a bite but still be firm). Drain the rice immediately and do not overcook.</p>
            <h3>5. Layer the Biryani</h3>
            <p>In a heavy-bottomed pot (or the same chicken pot if deep enough):</p>
            <ol>
                <li>Add a layer of cooked chicken with some gravy.</li>
                <li>Spread a layer of half-cooked rice on top.</li>
                <li>Sprinkle fried onions, chopped mint, coriander, and a bit of saffron milk or rose water.</li>
                <li>Repeat layers (chicken, then rice, then garnish).</li>
                <li>Finish with a top layer of rice, fried onions, mint/coriander, ghee, saffron milk.</li>
            </ol>
            <h3>6. Dum (Steam Cooking) the Biryani</h3>
            <p>Two options:</p>
            <h4>🥘 Stove Method:</h4>
            <p>Cover the pot with a tight lid or seal with dough (atta). Cook on very low heat for 20-25 minutes.</p>
            <h4>🔥 Oven Method:</h4>
            <p>Cover and bake in a preheated oven at 180°C (350°F) for 25-30 minutes.</p>
            <h3>7. Rest & Serve</h3>
            <p>After dum, let it rest for 10 minutes. Gently mix the biryani from the sides before serving. Serve hot with raita, salad, or boiled egg.</p>
            <hr>
            <h2>✅ Tips for Perfect Biryani</h2>
            <ul>
                <li>Use aged basmati rice for best texture.</li>
                <li>Don't skip fried onions – they add signature flavor.</li>
                <li>Don't overcook rice; dum cooking finishes the process.</li>
                <li>Adjust spices to your taste – biryani should be flavorful, not just hot.</li>
                <li>Use heavy-bottomed cookware to prevent burning.</li>
            </ul>
            <hr>
            <h2>🥗 Serve With:</h2>
            <ul>
                <li>Cucumber raita (yogurt with cucumber and spices)</li>
                <li>Boiled eggs</li>
                <li>Green chutney</li>
                <li>Onion salad</li>
                <li>Lemon wedges</li>
            </ul>
        `;
        ai.innerHTML = replay;
        user.style.marginRight = "20px";
        con.appendChild(ai);
    }
}
document.addEventListener('DOMContentLoaded', () => {
            const backgroundContainer = document.getElementById('body');
            const leafImages = [
                '../Pics/121.png',
                '../Pics/122.png',
                '../Pics/123.png',
                '../Pics/121.png',
                '../Pics/122.png',
                '../Pics/123.png',
                '../Pics/121.png',
                '../Pics/122.png',
                '../Pics/123.png'
            ];

            function createLeaf() {
                const leaf = document.createElement('div');
                leaf.classList.add('leaf');
                leaf.style.left = `${Math.random() * 100}vw`;
                leaf.style.top = `-10vh`;
                leaf.style.backgroundImage = `url('${leafImages[Math.floor(Math.random() * leafImages.length)]}')`;
                
                const size = Math.random() * 50 + 20; // Random size between 20px and 70px
                leaf.style.width = `${size}px`;
                leaf.style.height = `${size}px`;
                
                const animationDuration = Math.random() * 5 + 8; // Random duration between 8s and 13s
                leaf.style.animationDuration = `${animationDuration}s`;
                
                backgroundContainer.appendChild(leaf);
                
                setTimeout(() => {
                    leaf.remove();
                }, animationDuration * 1000);
            }

            setInterval(createLeaf, 500); // Create a new leaf every 0.5 seconds
        });