import { graphqlClient } from '@/lib/graphql-client';
import { VibeBuilderProject } from './types';

const GET_PROJECTS_QUERY = `
  query GetVibeBuilderProjects($input: DynamicQueryInput) {
    getVibeBuilderProjectItems(input: $input) {
      items {
        ItemId
        projectId
        userId
        name
        published
        publishedAt
        publicUrl
        pages
      }
    }
  }
`;

const INSERT_PROJECT_MUTATION = `
  mutation InsertVibeBuilderProject($input: VibeBuilderProjectInsertInput!) {
    insertVibeBuilderProjectItem(input: $input) {
      itemId
    }
  }
`;

const GET_PROJECT_BY_ID_QUERY = `
  query GetVibeBuilderProjectById($input: DynamicQueryInput) {
    getVibeBuilderProjectItems(input: $input) {
      items {
        ItemId
        projectId
        userId
        name
        published
        publishedAt
        publicUrl
        snapshot
        pages
      }
    }
  }
`;

const UPDATE_PROJECT_MUTATION = `
  mutation UpdateVibeBuilderProject($filter: String!, $input: VibeBuilderProjectUpdateInput!) {
    updateVibeBuilderProjectItem(filter: $filter, input: $input) {
      itemId
    }
  }
`;

export const getProjects = async (userId: string): Promise<VibeBuilderProject[]> => {
  try {
    const response = await graphqlClient.query({
      query: GET_PROJECTS_QUERY,
      variables: {
        input: {
          filter: JSON.stringify({ userId }),
          pageSize: 100,
          pageNo: 1
        }
      }
    });
    
    const items = (response as any)?.data?.getVibeBuilderProjectItems?.items || 
                  (response as any)?.getVibeBuilderProjectItems?.items || [];
    return items as VibeBuilderProject[];
  } catch (error) {
    console.error('Error fetching VibeBuilder projects:', error);
    return [];
  }
};

export const createProject = async (project: VibeBuilderProject): Promise<string | null> => {
  try {
    const response = await graphqlClient.mutate({
      query: INSERT_PROJECT_MUTATION,
      variables: {
        input: project
      }
    });
    
    const itemId = (response as any)?.data?.insertVibeBuilderProjectItem?.itemId || 
                   (response as any)?.insertVibeBuilderProjectItem?.itemId;
    return itemId;
  } catch (error) {
    console.error('Error creating VibeBuilder project:', error);
    return null;
  }
};

export const getProjectById = async (projectId: string): Promise<VibeBuilderProject | null> => {
  try {
    const response = await graphqlClient.query({
      query: GET_PROJECT_BY_ID_QUERY,
      variables: {
        input: {
          filter: JSON.stringify({ projectId }),
          pageSize: 1,
          pageNo: 1
        }
      }
    });
    
    const items = (response as any)?.data?.getVibeBuilderProjectItems?.items || 
                  (response as any)?.getVibeBuilderProjectItems?.items || [];
    return items.length > 0 ? (items[0] as VibeBuilderProject) : null;
  } catch (error) {
    console.error('Error fetching VibeBuilder project by id:', error);
    return null;
  }
};

export const updateProject = async (itemId: string, input: Partial<VibeBuilderProject>): Promise<boolean> => {
  try {
    // Exclude ItemId or internal fields if necessary. 
    // Assuming UDS takes standard partial input.
    await graphqlClient.mutate({
      query: UPDATE_PROJECT_MUTATION,
      variables: {
        filter: JSON.stringify({ _id: itemId }), // UDS standard is _id for update filter usually
        input
      }
    });
    return true;
  } catch (error) {
    console.error('Error updating VibeBuilder project:', error);
    return false;
  }
};

export const publishProject = async (projectId: string, pages: any[]): Promise<string | null> => {
  const publicUrl = `/site/${projectId}`;
  const success = await updateProject(projectId, {
    published: true,
    publishedAt: Date.now(),
    publicUrl,
    snapshot: {
      pages
    }
  });
  
  return success ? publicUrl : null;
};

export const deleteProject = async (itemId: string): Promise<boolean> => {
  try {
    const DELETE_PROJECT_MUTATION = `
      mutation DeleteVibeBuilderProject($filter: String!) {
        deleteVibeBuilderProjectItem(filter: $filter) {
          itemId
        }
      }
    `;
    await graphqlClient.mutate({
      query: DELETE_PROJECT_MUTATION,
      variables: {
        filter: JSON.stringify({ _id: itemId })
      }
    });
    return true;
  } catch (error) {
    console.error('Error deleting VibeBuilder project:', error);
    return false;
  }
};
