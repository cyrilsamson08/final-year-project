import { useState } from 'react';
import { message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@store/projectStore';
import { useAuthStore } from '@store/authStore';
import { useManagementStore } from '@store/managementStore';
import type { Project, Priority, ProjectStatus, Domain } from '@app-types/index';

export interface ProjectFormData {
  title: string;
  projectId: string;
  client: string;
  organization: string;
  engineer: string;
  department: string;
  description: string;
  priority: Priority;
  status: ProjectStatus;
  startDate: string;
  expectedEndDate: string;
  domain?: Domain;
  imageFile?: File | null;
  imagePreview?: string;
}

export const useProjectWizard = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<ProjectFormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { addProject } = useProjectStore();
  const { addActivityLog } = useManagementStore();

  const nextStep = (stepData: Partial<ProjectFormData>) => {
    setFormData((prev) => ({ ...prev, ...stepData }));
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  const submitProject = async () => {
    if (!formData.domain || !formData.title) {
      message.error('Project title and domain are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const newId = String(Date.now());
      const newProject: Project = {
        id: newId,
        projectId: formData.projectId || `PRJ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
        userId: user?.id || 'sys-01',
        title: formData.title,
        description: formData.description || '',
        domain: formData.domain,
        client: formData.client || '',
        organization: formData.organization || 'R&D Department',
        engineer: formData.engineer || user?.name || 'Lead Specialist',
        department: formData.department || (formData.domain === 'engineering' ? 'Mechanical Engineering' : 'Textile Technology'),
        priority: formData.priority || 'medium',
        status: (formData.status as ProjectStatus) || 'in-progress',
        currentStep: 2,
        date: formData.startDate || new Date().toISOString().split('T')[0],
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        expectedEndDate: formData.expectedEndDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        componentsCount: 1,
        faultsCount: 0,
        cadStatus: formData.domain === 'engineering' ? 'pending' : 'not-applicable',
        simulationStatus: formData.domain === 'engineering' ? 'pending' : 'not-applicable',
        reportStatus: 'pending',
        imageUrl: formData.imagePreview || (formData.domain === 'engineering'
          ? 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'
          : 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80'),
      };

      addProject(newProject);

      // Add to activity log
      addActivityLog({
        id: `act-${Date.now()}`,
        user: user?.name || 'Lead Engineer',
        action: 'Project Created',
        project: newProject.title,
        projectId: newProject.id,
        type: 'project_created',
        time: 'Just now',
        timestamp: new Date().toISOString(),
      });

      message.success('Project created and added to directory successfully!');
      navigate(`/app/projects/${newProject.id}`);
    } catch (error) {
      message.error('Failed to create project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    currentStep,
    setCurrentStep,
    formData,
    nextStep,
    prevStep,
    submitProject,
    isSubmitting,
  };
};

