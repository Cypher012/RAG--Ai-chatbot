import { Pinecone } from "@pinecone-database/pinecone";
import OpenAI from "openai";
import { OPENAI_API_KEY, PINECONE_API_KEY, OPENAI_EMBEDDING, PINECONE_INDEX_NAME, OPENAI_MODEL } from "../index.mjs";
import {SystemPrompt} from "./prompt.mjs";


const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

// Initialize Pinecone
const pinecone = new Pinecone({
  apiKey: PINECONE_API_KEY,
});

const index = pinecone.index(PINECONE_INDEX_NAME);

export async function queryChatbot(userQuery) {
  // 1. Embed the user query
  const embeddingResponse = await openai.embeddings.create({
    model: OPENAI_EMBEDDING,
    input: userQuery,
  });
  const queryVector = embeddingResponse.data[0].embedding;

  // 2. Query Pinecone
  const searchResponse = await index.query({
    vector: queryVector,
    topK: 8,
    includeMetadata: true,
  });

 const retrievedContext = searchResponse.matches
          .map((match) => {
            const md = match.metadata || {};
            // console.log(md)

            // Check if it's a lecturer
            if (md.full_name) {
              return `
                Lecturer
                --------
                Name: ${md.full_name}
                Title: ${md.title}
                Email: ${md.email}
                Department: ${md.department}
                Role: ${md.role}
                Research Areas: ${Array.isArray(md.researchAreas) ? md.researchAreas.join(", ") : md.researchAreas || "N/A"}
                Courses: ${md.courses || "N/A"}
                Publications: ${md.publications || "N/A"}
              `;
            }

            // Otherwise assume it's a course
            if (md.course_code) {
              return `
                Course
                ------
                Code: ${md.course_code}
                Title: ${md.course_title}
                Departments: ${Array.isArray(md.departments) ? md.departments.join(", ") : md.departments || "N/A"}
                Lecturers: ${Array.isArray(md.lecturers) ? md.lecturers.join(", ") : md.lecturers || "N/A"}
              `;
            }

            // Fallback
            return md.text || "Unknown record";
          }).join("\n\n");

  // 3. Ask OpenAI with streaming
  const completion = await openai.chat.completions.create({
  model: OPENAI_MODEL,
  stream: true,
  messages: [
    { role: "system", content: SystemPrompt() },
    {
      role: "system",
      content: `Relevant context from knowledge base:\n${retrievedContext || "No context found."}`,
    },
    // ...history
    //   .filter((msg) => msg.type === "user" || msg.type === "ai_stream")
    //   .map((msg) => ({
    //     role: msg.type === "user" ? "user" as const : "assistant" as const,
    //     content: msg.data,
    //   })),
    { role: "user", content: userQuery },
  ],
});

  function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
  }


  for await (const chunk of completion) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      process.stdout.write(content);
      await delay(50)
    }
  }

  console.log("\n--- end of response ---");
}




(async () => {
  await queryChatbot("What courses does Engr Gbadebo teaches");
})();



