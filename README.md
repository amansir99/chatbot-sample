# SmartChat

SmartChat is an AI-powered chat application built with Next.js.

## Getting Started

To run this project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Developer99aman/SmartChat.git
    cd SmartChat
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up your API Key:**
    Rename the `.env.example` file to `.env.local` and paste your Gemini API key.
    ```
    GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
    ```
    This API key is essential for the application to function correctly, especially when deploying or publishing your project.

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    or
5.  **Run the development server:**
    ```bash
    npm run build
    npm start
    ```
    both commands to run the project

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deployment

This project can be easily deployed to Vercel. Make sure your `GEMINI_API_KEY` is correctly configured in your deployment environment variables.
