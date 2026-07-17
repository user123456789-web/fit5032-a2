import { defineStore } from 'pinia'
import { ref } from 'vue'

const DEFAULT_RESOURCES = [
  {
    id: '1',
    title: '5-Minute Breathing Exercise',
    category: 'mindfulness',
    duration: '5 min',
    level: 'beginner',
    description: 'A simple guided breathing exercise to help calm your mind and reduce stress.',
    author: 'MindCare Team'
  },
  {
    id: '2',
    title: 'Body Scan Meditation',
    category: 'mindfulness',
    duration: '15 min',
    level: 'beginner',
    description: 'Progressively relax each part of your body from head to toe.',
    author: 'MindCare Team'
  },
  {
    id: '3',
    title: 'Thought Record Worksheet',
    category: 'cbt',
    duration: '10 min',
    level: 'intermediate',
    description: 'Identify and challenge unhelpful thought patterns using CBT techniques.',
    author: 'Dr. Sarah Chen'
  },
  {
    id: '4',
    title: 'Behavioural Activation Guide',
    category: 'cbt',
    duration: '15 min',
    level: 'intermediate',
    description: 'Break the cycle of avoidance and low mood by scheduling meaningful activities.',
    author: 'Dr. Sarah Chen'
  },
  {
    id: '5',
    title: 'Sleep Hygiene Guide',
    category: 'self-help',
    duration: '8 min',
    level: 'beginner',
    description: 'Practical tips for improving your sleep quality and bedtime routine.',
    author: 'MindCare Team'
  },
  {
    id: '6',
    title: 'Managing Anxiety at Work',
    category: 'self-help',
    duration: '10 min',
    level: 'intermediate',
    description: 'Strategies for coping with workplace anxiety and communicating with your manager.',
    author: 'MindCare Team'
  },
  {
    id: '7',
    title: 'Guided Relaxation Audio',
    category: 'audio',
    duration: '20 min',
    level: 'beginner',
    description: 'A calming guided relaxation recording with peaceful background music.',
    author: 'MindCare Team'
  },
  {
    id: '8',
    title: 'Mindfulness for Sleep',
    category: 'audio',
    duration: '25 min',
    level: 'beginner',
    description: 'A bedtime mindfulness practice to help you drift off naturally.',
    author: 'MindCare Team'
  }
]

export const useResourceStore = defineStore('resources', () => {
  // Seed defaults if localStorage is empty
  if (!localStorage.getItem('mc_resources')) {
    localStorage.setItem('mc_resources', JSON.stringify(DEFAULT_RESOURCES))
  }

  const resources = ref(JSON.parse(localStorage.getItem('mc_resources')))

  function getById(id) {
    return resources.value.find(r => r.id === id) || null
  }

  function search(query, category) {
    let result = resources.value
    if (category) {
      result = result.filter(r => r.category === category)
    }
    if (query) {
      const q = query.toLowerCase()
      result = result.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      )
    }
    return result
  }

  return { resources, getById, search }
})
