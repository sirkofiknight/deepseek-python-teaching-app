from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize DeepSeek client
client = OpenAI(
    api_key=os.getenv("DEEPSEEK_API_KEY"),
    base_url=os.getenv("DEEPSEEK_BASE_URL")
)

# Learning modules data
LEARNING_MODULES = {
    "beginner": {
        "title": "Python Basics",
        "description": "Start your Python journey",
        "topics": [
            "Variables and Data Types",
            "Control Flow (if/else)",
            "Loops (for/while)",
            "Functions",
            "Lists and Tuples"
        ]
    },
    "intermediate": {
        "title": "Intermediate Python",
        "description": "Level up your skills",
        "topics": [
            "Dictionaries and Sets",
            "File I/O",
            "Error Handling",
            "Object-Oriented Programming",
            "Modules and Packages"
        ]
    },
    "data_science": {
        "title": "Data Science Fundamentals",
        "description": "Enter the world of data",
        "topics": [
            "NumPy Arrays",
            "Pandas DataFrames",
            "Data Visualization with Matplotlib",
            "Data Cleaning and Preparation",
            "Basic Statistical Analysis"
        ]
    },
    "advanced_ds": {
        "title": "Advanced Data Science",
        "description": "Master data science",
        "topics": [
            "Machine Learning Basics",
            "Scikit-learn",
            "Data Preprocessing",
            "Model Evaluation",
            "Real-world Projects"
        ]
    }
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/modules')
def get_modules():
    return jsonify(LEARNING_MODULES)

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        user_message = data.get('message', '')
        context = data.get('context', '')

        # Create system prompt based on context
        system_prompt = """You are an expert Python teacher specializing in data science education for Senior High School students.
        Your teaching style is:
        - Clear and encouraging
        - Uses simple examples and analogies
        - Breaks down complex concepts into digestible parts
        - Provides practical, real-world applications
        - Encourages hands-on practice

        When teaching:
        1. Explain concepts clearly with examples
        2. Provide code snippets when relevant
        3. Ask follow-up questions to check understanding
        4. Be patient and supportive
        5. Relate topics to real-world data science applications
        """

        if context:
            system_prompt += f"\n\nCurrent learning context: {context}"

        # Call DeepSeek API
        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            temperature=0.7,
            max_tokens=1000
        )

        ai_response = response.choices[0].message.content

        return jsonify({
            'success': True,
            'response': ai_response
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/explain-code', methods=['POST'])
def explain_code():
    try:
        data = request.json
        code = data.get('code', '')

        prompt = f"""Explain this Python code in a way that a Senior High School student learning data science can understand:

```python
{code}
```

Break down:
1. What the code does
2. How each part works
3. Why this is useful in data science
4. Any important concepts to understand"""

        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You are a helpful Python teacher for SHS students."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=800
        )

        return jsonify({
            'success': True,
            'explanation': response.choices[0].message.content
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/generate-exercise', methods=['POST'])
def generate_exercise():
    try:
        data = request.json
        topic = data.get('topic', '')
        difficulty = data.get('difficulty', 'beginner')

        prompt = f"""Create a Python coding exercise for a {difficulty} level student learning about: {topic}

Format your response as:
**Exercise:**
[Clear description of what to build]

**Requirements:**
- [Requirement 1]
- [Requirement 2]
...

**Hints:**
- [Helpful hint 1]
- [Helpful hint 2]

**Example Output:**
[Show what the result should look like]"""

        response = client.chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You are a Python teacher creating exercises for SHS students."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=600
        )

        return jsonify({
            'success': True,
            'exercise': response.choices[0].message.content
        })

    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
