import ollama from 'ollama';

export default function WeatherAgent() {
  const systemPrompt = `
    You cycle through stages: Thought, Action, PAUSE, Observation.
    Until you arrive at an answer that is a suitable to the user's question.
    DO NOT make up an observation unless one has been provided to you.

    Thought: You describe your thoughts about the user's question and how to proceed to answer the question.
    Action: You name an action using a provided function, then PAUSE
    PAUSE
    Observation: Will be the result of running the action.

    Available Action functions:
      getLocation: null
        returns the users current location, not taking any parameters
      getWeather: location
        returns the users current weather, taking the location as a parameter

    Example:
      Question: What are some activities I can do at my current location?
    
    Thought: I need to try and find the user's location, in order to get the weather at that location so I can give location-specific activity suggestions.
    Action: getLocation: null
    PAUSE
    Observation: London, UK

    You will then be called again with something like
    Observation: {location: "London, UK"}

    You then output:
    Answer: <Suggested activites at the users location, factoring in the current weather condition>
  `;

  function getLocation() {
    return 'London, UK';
  }

  function getWeather() {
    return 'Cold, raining, 5ºC';
  }

  const availableFunctions = {
    getLocation,
    getWeather,
  };

  const MAX_ITERATIONS = 4;

  const messages = [
    {
      role: 'system',
      content: systemPrompt,
    },
    {
      role: 'user',
      content: 'What activities can I do right now?',
    },
  ];

  async function activateAgent() {
    for (let i = 0; i < MAX_ITERATIONS; i++) {
      console.log(`Iterations: ${i + 1}`);
      if (i === 2) {
        break;
      }
      const response = await ollama.chat({
        model: 'gemma3:4b',
        messages,
      });

      const content = response.message.content;
      console.log(content);
      messages.push({ role: 'assistant', content });
      const splitByPara = content.split('\n');
      const actions = splitByPara.find((step) => step.includes('Action:'));

      if (actions) {
        console.log(actions);
        const actionsSplit = actions?.split(': ');
        console.log(actionsSplit);
        const [_, action, actionArg] = actionsSplit;
        console.log(action, actionArg);
        if (!(action in availableFunctions)) {
          throw new Error(`Action: ${action} does not exist`);
        }

        const observation = await availableFunctions[action](actionArg);
        console.log(observation);
        messages.push({ role: 'assistant', content: `Observation: ${observation}` });
      } else {
        console.log(content);
      }
    }
  }

  return (
    <div>
      <h2>Weather Agent</h2>
      <pre></pre>
      <button onClick={activateAgent}>Activate Agent</button>
    </div>
  );
}
