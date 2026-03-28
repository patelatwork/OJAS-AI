import os
import gradio as gr
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel

# Grab the secret token from the Space's environment
hf_token = os.environ.get("HF_TOKEN")

# 1. Load the models
base_model_id = "unsloth/gemma-2b" 
adapter_id = "dhruvpatel93/ojas-ayurveda-gemma-2b"

print("Loading tokenizer...")
tokenizer = AutoTokenizer.from_pretrained(base_model_id, token=hf_token)

print("Loading base model...")
# Added low_cpu_mem_usage=True to prevent RAM spikes that crash the Free Tier!
base_model = AutoModelForCausalLM.from_pretrained(
    base_model_id, 
    torch_dtype=torch.bfloat16, 
    device_map="cpu",
    low_cpu_mem_usage=True, 
    token=hf_token
)

print("Applying Ayurvedic LoRA adapter...")
model = PeftModel.from_pretrained(base_model, adapter_id, token=hf_token)

# 2. Define the prediction function
def ask_ojas(message, history):
    print(f"\n--- NEW QUESTION ---")
    print(f"User asked: {message}")
    
    # FEW-SHOT PROMPT
    prompt = f"""You are Ojas.ai, an expert Ayurvedic AI assistant. Answer the user's question clearly and concisely based on classical Ayurvedic texts. Do not repeat yourself.

Question: What are the properties of Tulsi?
Answer: Tulsi, also known as Holy Basil, is revered in Ayurveda for its medicinal properties. It is hot in potency, balances Kapha and Vata doshas, and is widely used to treat respiratory disorders, coughs, and fevers. It is not recommended in excess for high Pitta.

Question: {message}
Answer:"""

    inputs = tokenizer(prompt, return_tensors="pt")
    
    outputs = model.generate(
        **inputs,
        max_new_tokens=150, 
        temperature=0.35, 
        do_sample=True,
        repetition_penalty=1.2, 
        no_repeat_ngram_size=4, 
        eos_token_id=tokenizer.eos_token_id, 
        pad_token_id=tokenizer.eos_token_id,
    )
    
    response = tokenizer.decode(outputs[0], skip_special_tokens=True)
    final_answer = response.split(f"Question: {message}\nAnswer:")[-1].strip()
    
    print(f"Finished generating answer.")
    return final_answer

# 3. Create the Gradio interface
demo = gr.ChatInterface(
    fn=ask_ojas,
    title="🌿 Ojas.ai - Ayurvedic Assistant",
    description="Ask me anything about Ayurveda! *(Note: Running on a free CPU, so answers take a moment to generate)*"
)

if __name__ == "__main__":
    # Disabled the experimental SSR mode to prevent container crashing
    demo.launch(ssr_mode=False)