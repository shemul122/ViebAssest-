import React, { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../App';
import { Project, FileNode } from '../types';
import HomePage from './HomePage';
import EditorPage from './EditorPage';
import { v4 as uuidv4 } from 'uuid';

const getInitialFiles = (language: string): FileNode[] => {
    switch (language) {
        case 'HTML, CSS & JS':
            return [
                { id: uuidv4(), name: 'index.html', path: 'index.html', content: '<!DOCTYPE html>\\n<html>\\n<head>\\n  <title>My App</title>\\n  <link rel="stylesheet" href="style.css">\\n</head>\\n<body>\\n  <h1>Hello, World!</h1>\\n  <script src="script.js"></script>\\n</body>\\n</html>', type: 'file' },
                { id: uuidv4(), name: 'style.css', path: 'style.css', content: 'body {\\n  font-family: sans-serif;\\n}', type: 'file' },
                { id: uuidv4(), name: 'script.js', path: 'script.js', content: 'console.log("Hello from script.js");', type: 'file' },
            ];
        case 'Java & XML':
            return [
                 { id: uuidv4(), name: 'MainActivity.java', path: 'app/src/main/java/com/example/myapp/MainActivity.java', content: 'package com.example.myapp;\\n\\npublic class MainActivity {\\n\\n}', type: 'file' },
                 { id: uuidv4(), name: 'activity_main.xml', path: 'app/src/main/res/layout/activity_main.xml', content: '<?xml version="1.0" encoding="utf-8"?>\\n<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android">\\n</LinearLayout>', type: 'file' },
            ];
        case 'Flutter':
            return [
                // FIX: Switched to double quotes for the content string to avoid escaping issues with single quotes in the Dart code.
                { id: uuidv4(), name: 'main.dart', path: 'lib/main.dart', content: "import 'package:flutter/material.dart';\\n\\nvoid main() {\\n  runApp(const MyApp());\\n}\\n\\nclass MyApp extends StatelessWidget {\\n  const MyApp({super.key});\\n\\n  @override\\n  Widget build(BuildContext context) {\\n    return MaterialApp(\\n      home: Scaffold(\\n        appBar: AppBar(title: const Text('My Flutter App')),\n        body: const Center(child: Text('Hello, World!')),\n      ),\\n    );\\n  }\\n}\\n", type: 'file' },
            ];
        case 'PHP':
             return [
                { id: uuidv4(), name: 'index.php', path: 'index.php', content: '<?php\\n\\necho "Hello, World!";\\n\\n?>', type: 'file' },
             ];
        default:
            return [];
    }
};

const UserApp: React.FC = () => {
  const { currentUser, drivePermissionGranted } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loadingProjects, setLoadingProjects] = useState<boolean>(true);

  useEffect(() => {
    const fetchProjects = async () => {
      if (currentUser && drivePermissionGranted) {
        try {
          setLoadingProjects(true);
          const q = query(collection(db, 'projects'), where('ownerId', '==', currentUser.uid));
          const querySnapshot = await getDocs(q);
          const userProjects = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
          setProjects(userProjects);
        } catch (error) {
          console.error("Error fetching projects:", error);
        } finally {
          setLoadingProjects(false);
        }
      } else {
        setProjects([]);
        setLoadingProjects(false);
      }
    };

    fetchProjects();
  }, [currentUser, drivePermissionGranted]);

  const handleCreateProject = async (name: string, language: string) => {
    if (!currentUser) {
      alert("Please sign in to create projects.");
      return;
    }
    if(!drivePermissionGranted) {
        alert("Please grant Drive permission to save projects. You can do this from the user menu in the header.");
        return;
    }

    const newProject: Omit<Project, 'id'> = {
      name,
      language,
      files: getInitialFiles(language),
      ownerId: currentUser.uid,
    };

    try {
      const docRef = await addDoc(collection(db, 'projects'), newProject);
      const createdProject = { id: docRef.id, ...newProject };
      setProjects(prev => [...prev, createdProject as Project]);
      setSelectedProject(createdProject as Project);
    } catch (error) {
      console.error("Error creating project:", error);
    }
  };
  
  const handleUpdateProject = async (updatedProject: Project) => {
     if (!currentUser || !drivePermissionGranted) return;
     try {
       const projectRef = doc(db, 'projects', updatedProject.id);
       await setDoc(projectRef, updatedProject, { merge: true });
       setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
       setSelectedProject(updatedProject);
     } catch (error) {
        console.error("Error updating project:", error);
     }
  };

  if (selectedProject) {
    return <EditorPage project={selectedProject} onProjectUpdate={handleUpdateProject} onExit={() => setSelectedProject(null)} />;
  }

  return (
    <HomePage
      projects={projects}
      onSelectProject={setSelectedProject}
      onCreateProject={handleCreateProject}
      loading={loadingProjects}
    />
  );
};

export default UserApp;