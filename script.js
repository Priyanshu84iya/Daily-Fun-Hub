// API URLs
const APIs = {
    joke: 'https://v2.jokeapi.dev/joke/Any?blacklistFlags=nsfw,religious,political,racist,sexist,explicit&type=single',
    jokeFallback: 'https://official-joke-api.appspot.com/random_joke',
    quote: 'https://api.quotable.io/random',
    quoteFallback: 'https://zenquotes.io/api/random',
    trivia: 'https://numbersapi.com/random/trivia'
};

// DOM elements
const elements = {
    jokeContent: document.getElementById('joke-content'),
    quoteContent: document.getElementById('quote-content'),
    factContent: document.getElementById('fact-content'),
    refreshBtn: document.getElementById('refresh-btn'),
    themeToggle: document.getElementById('theme-toggle'),
    loading: document.getElementById('loading')
};

// Utility functions
function showLoading() {
    elements.loading.classList.remove('hidden');
}

function hideLoading() {
    elements.loading.classList.add('hidden');
}

// Fallback content when APIs fail
const fallbackContent = {
    jokes: [
        "Why don't scientists trust atoms? — Because they make up everything!",
        "Why did the scarecrow win an award? — He was outstanding in his field!",
        "Why don't eggs tell jokes? — They'd crack each other up!",
        "What do you call a fake noodle? — An impasta!",
        "Why did the math book look so sad? — Because it had too many problems!"
    ],
    quotes: [
        '"The only way to do great work is to love what you do." — Steve Jobs',
        '"Life is what happens to you while you\'re busy making other plans." — John Lennon',
        '"The future belongs to those who believe in the beauty of their dreams." — Eleanor Roosevelt',
        '"It is during our darkest moments that we must focus to see the light." — Aristotle',
        '"Success is not final, failure is not fatal: it is the courage to continue that counts." — Winston Churchill'
    ],
    facts: [
        "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly edible.",
        "A group of flamingos is called a 'flamboyance'.",
        "Octopuses have three hearts and blue blood.",
        "Bananas are berries, but strawberries aren't.",
        "A shrimp's heart is in its head."
    ]
};

function getRandomFallback(type) {
    const items = fallbackContent[type];
    return items[Math.floor(Math.random() * items.length)];
}

function addFadeInAnimation(element) {
    element.classList.add('content-loading');
    setTimeout(() => element.classList.remove('content-loading'), 800);
}

function setError(element, message) {
    element.textContent = message;
    element.parentElement.classList.add('error');
    element.classList.remove('placeholder');
    setTimeout(() => element.parentElement.classList.remove('error'), 3000);
}

function setSuccess(element) {
    element.parentElement.classList.add('success');
    element.classList.remove('placeholder');
    setTimeout(() => element.parentElement.classList.remove('success'), 2000);
}

// Generic fetch function with error handling
async function fetchData(url, options = {}) {
    try {
        showLoading();
        console.log(`Fetching from: ${url}`);
        
        const response = await fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...options.headers
            }
        });

        console.log(`Response status: ${response.status}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Data received:', data);
        return data;
    } catch (error) {
        console.error('Fetch error details:', error);
        throw error;
    } finally {
        hideLoading();
    }
}

// API functions
async function getRandomJoke() {
    try {
        console.log('Fetching joke from:', APIs.joke);
        let data;
        
        try {
            // Try primary joke API (JokeAPI v2)
            data = await fetchData(APIs.joke);
            
            let jokeText;
            if (data.type === 'single') {
                jokeText = data.joke;
            } else if (data.setup && data.delivery) {
                jokeText = `${data.setup} — ${data.delivery}`;
            } else {
                throw new Error('Invalid joke format');
            }
            
            elements.jokeContent.textContent = jokeText;
        } catch (primaryError) {
            console.log('Primary joke API failed, trying fallback:', primaryError);
            
            // Try fallback API
            data = await fetchData(APIs.jokeFallback);
            const jokeText = `${data.setup} — ${data.punchline}`;
            elements.jokeContent.textContent = jokeText;
        }
        
        addFadeInAnimation(elements.jokeContent);
        setSuccess(elements.jokeContent);
    } catch (error) {
        console.error('All joke APIs failed:', error);
        
        // Use fallback content
        elements.jokeContent.textContent = getRandomFallback('jokes');
        addFadeInAnimation(elements.jokeContent);
        
        // Show as success but with a note
        elements.jokeContent.style.fontStyle = 'italic';
        setTimeout(() => {
            elements.jokeContent.style.fontStyle = 'normal';
        }, 3000);
    }
}

async function getRandomQuote() {
    try {
        console.log('Fetching quote from:', APIs.quote);
        let data;
        
        try {
            // Try primary quote API
            data = await fetchData(APIs.quote);
            const quoteText = `"${data.content}" — ${data.author}`;
            elements.quoteContent.textContent = quoteText;
        } catch (primaryError) {
            console.log('Primary quote API failed, trying fallback:', primaryError);
            
            // Try fallback (note: this might have CORS issues)
            const response = await fetch('https://api.quotegarden.io/v3/quotes/random');
            if (!response.ok) throw new Error('Fallback API failed');
            
            data = await response.json();
            const quoteText = `"${data.data.quoteText}" — ${data.data.quoteAuthor}`;
            elements.quoteContent.textContent = quoteText;
        }
        
        addFadeInAnimation(elements.quoteContent);
        setSuccess(elements.quoteContent);
    } catch (error) {
        console.error('All quote APIs failed:', error);
        
        // Use fallback content
        elements.quoteContent.textContent = getRandomFallback('quotes');
        addFadeInAnimation(elements.quoteContent);
        
        // Show as success but with a note
        elements.quoteContent.style.fontStyle = 'italic';
        setTimeout(() => {
            elements.quoteContent.style.fontStyle = 'normal';
        }, 3000);
    }
}

async function getRandomTrivia() {
    try {
        console.log('Fetching trivia from:', APIs.trivia);
        
        // Numbers API returns plain text, so we handle it differently
        showLoading();
        const response = await fetch(APIs.trivia);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const triviaText = await response.text();
        hideLoading();
        
        elements.factContent.textContent = triviaText;
        addFadeInAnimation(elements.factContent);
        setSuccess(elements.factContent);
    } catch (error) {
        hideLoading();
        console.error('Trivia API failed:', error);
        
        // Use fallback content
        elements.factContent.textContent = getRandomFallback('facts');
        addFadeInAnimation(elements.factContent);
        
        // Show as success but with a note
        elements.factContent.style.fontStyle = 'italic';
        setTimeout(() => {
            elements.factContent.style.fontStyle = 'normal';
        }, 3000);
    }
}

// Theme toggle functionality
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Update theme icon with animation
    const themeIcon = elements.themeToggle.querySelector('.theme-icon');
    themeIcon.style.transform = 'scale(0)';
    
    setTimeout(() => {
        themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        themeIcon.style.transform = 'scale(1)';
    }, 150);
    
    // Save theme preference
    localStorage.setItem('theme', newTheme);
    
    // Add sparkle effect
    addSparkleEffect(elements.themeToggle);
}

// Load saved theme on page load
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeIcon = elements.themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
}

// Function to refresh all content
async function refreshAllContent() {
    elements.refreshBtn.disabled = true;
    elements.refreshBtn.textContent = 'Refreshing...';
    
    // Add loading animation to all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.style.opacity = '0.7';
        section.style.transform = 'scale(0.98)';
    });
    
    try {
        // Fetch all APIs concurrently
        await Promise.all([
            getRandomJoke(),
            getRandomQuote(),
            getRandomTrivia()
        ]);
    } catch (error) {
        console.error('Error refreshing content:', error);
    } finally {
        elements.refreshBtn.disabled = false;
        elements.refreshBtn.textContent = 'Refresh All';
        
        // Reset section animations
        sections.forEach((section, index) => {
            setTimeout(() => {
                section.style.opacity = '1';
                section.style.transform = 'scale(1)';
            }, index * 100);
        });
    }
}

// Event listeners
elements.refreshBtn.addEventListener('click', refreshAllContent);
elements.themeToggle.addEventListener('click', toggleTheme);

// Allow Enter key to trigger refresh
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        refreshAllContent();
    }
});

// Allow 'T' key to toggle theme
document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.altKey) {
        toggleTheme();
    }
});

// Initialize with some default content
document.addEventListener('DOMContentLoaded', () => {
    console.log('Daily Fun Hub loaded successfully!');
    
    // Load saved theme
    loadSavedTheme();
    
    // Add some initial interactivity with staggered animations
    const sections = document.querySelectorAll('.content-section');
    sections.forEach((section, index) => {
        section.style.animationDelay = `${index * 0.1}s`;
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        
        // Trigger animation
        setTimeout(() => {
            section.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, 100 + (index * 100));
    });

    // Load initial content automatically with a slight delay
    setTimeout(() => {
        refreshAllContent();
    }, 800);
});

// Add some fun interactions
function addSparkleEffect(element) {
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    
    // Create multiple sparkles for better effect
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const sparkle = document.createElement('div');
            sparkle.style.position = 'absolute';
            sparkle.style.width = '4px';
            sparkle.style.height = '4px';
            sparkle.style.background = 'var(--accent-color)';
            sparkle.style.borderRadius = '50%';
            sparkle.style.pointerEvents = 'none';
            sparkle.style.animation = 'sparkle 0.8s ease-out forwards';
            sparkle.style.zIndex = '10';
            
            const rect = element.getBoundingClientRect();
            sparkle.style.left = Math.random() * rect.width + 'px';
            sparkle.style.top = Math.random() * rect.height + 'px';
            
            element.appendChild(sparkle);
            
            setTimeout(() => sparkle.remove(), 800);
        }, i * 100);
    }
}

// Add sparkle effect to refresh button on click
elements.refreshBtn.addEventListener('click', (e) => {
    addSparkleEffect(e.target);
});

// Add CSS for sparkle animation
const style = document.createElement('style');
style.textContent = `
    @keyframes sparkle {
        0% { 
            opacity: 1; 
            transform: scale(0) rotate(0deg); 
        }
        100% { 
            opacity: 0; 
            transform: scale(1) rotate(180deg); 
        }
    }
`;
document.head.appendChild(style);