import React from 'react';
import { StyleSheet, Text } from 'react-native';
// axios
import api from '../../axios';
// redux
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch } from '../../redux/store';
import { selectAllProjects } from '../../redux/selectors/projectSelectors';
import { setSelectedProject, setProjects, setBaseProjectId, updateProject, deleteProject, createProject } from '../../redux/slices/projectsSlice';
// types
import Project from '../../types/Project.interface';
// router
import { useRouter } from 'expo-router';

export default function ProjectsList() {
  const router = useRouter();

  // redux
  const dispatch = useDispatch<AppDispatch>();
  const localProjects: Project[] = useSelector(selectAllProjects());

  // navigate functions
  const linkToProject = (projectId: string | number) => {
    router.navigate(`/projects/${projectId}`);
  }

  const fetchProjects = () => {
    api.get('/projects/get')
      .then((res) => {
        console.log(res);
        const data: Project[] = res.data;
        dispatch(setProjects(data));

        const baseProject = data.find((current: Project) => current.isBaseProject);
        if (baseProject) {
          dispatch(setSelectedProject(baseProject.id));
          dispatch(setBaseProjectId(baseProject.id));
        }
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const [editVisible, setEditVisible] = React.useState(false);
  const [deleteVisible, setDeleteVisible] = React.useState(false);
  const [addVisible, setAddVisible] = React.useState(false);
  const [currentProject, setCurrentProject] = React.useState<Project | null>(null);
  const [newName, setNewName] = React.useState("");

  const openEdit = (project: Project) => {
    setCurrentProject(project);
    setNewName(project.name);
    setEditVisible(true);
  };

  const openDelete = (project: Project) => {
    setCurrentProject(project);
    setDeleteVisible(true);
  };

  const openAdd = () => {
    setNewName('');
    setAddVisible(true);
  };

  const confirmEdit = () => {
    if (currentProject) {
      api.put(`/projects/update/${currentProject.id}`, {
        name: newName
      })
        .then((res) => {
          console.log(res);
          const updatedProject: Project = res.data;
          dispatch(updateProject(updatedProject));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setEditVisible(false);

          // TODO: implement loading feedback
        });
    }
  };

  const confirmDelete = () => {
    if (currentProject) {
      api.delete(`/projects/delete/${currentProject.id}`)
        .then((res) => {
          console.log(res);

          dispatch(deleteProject(currentProject.id));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setDeleteVisible(false);

          // TODO: implement loading feedback
        });
    }
  };

  const confirmAdd = () => {
    api.post(`/projects/create`, {
      name: newName
    })
      .then((res) => {
        const createdProject: Project = res.data;
        dispatch(createProject(createdProject));
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setAddVisible(false);
        setNewName('');

        // TODO: implement loading feedback
      });
  }

  React.useEffect(() => {
    fetchProjects();
  }, []);

  return (
    // <List.Section style={styles.container}>
    //   <List.Subheader>Projects</List.Subheader>

    //   { localProjects.length ? <>
    //     {localProjects.map((project: Project) => (
    //       <List.Item
    //         key={project.id}
    //         title={project.name}
    //         onPress={() => { linkToProject(project.id); }}
    //         right={() => <>
    //           <IconButton icon="pencil" onPress={() => openEdit(project)} />
    //           <IconButton icon="delete" onPress={() => openDelete(project)} />
    //         </>}
    //       />
    //     ))}
    //     <List.Item
    //       title={"Add Project"}
    //       onPress={() => { setAddVisible(true); }}
    //       left={() => <>
    //         <List.Icon icon="plus" />
    //       </>}
    //     />
    //   </> : <>
    //     <Text>Loading...</Text>
    //   </>}

    //   {/* Edit Dialog */}
    //   <Portal>
    //     <Dialog visible={editVisible} onDismiss={() => setAddVisible(false)}>
    //       <Dialog.Title>Edit Project</Dialog.Title>
    //       <Dialog.Content>
    //         <TextInput
    //           label="Project name"
    //           value={newName}
    //           onChangeText={setNewName}
    //         />
    //       </Dialog.Content>
    //       <Dialog.Actions>
    //         <Button onPress={() => setAddVisible(false)}>Cancel</Button>
    //         <Button onPress={confirmEdit}>Save</Button>
    //       </Dialog.Actions>
    //     </Dialog>
    //   </Portal>

    //   {/* Add Dialog */}
    //   <Portal>
    //     <Dialog visible={addVisible} onDismiss={() => setEditVisible(false)}>
    //       <Dialog.Title>Add Project</Dialog.Title>
    //       <Dialog.Content>
    //         <TextInput
    //           label="Project name"
    //           value={newName}
    //           onChangeText={setNewName}
    //         />
    //       </Dialog.Content>
    //       <Dialog.Actions>
    //         <Button onPress={() => setEditVisible(false)}>Cancel</Button>
    //         <Button onPress={confirmAdd}>Add</Button>
    //       </Dialog.Actions>
    //     </Dialog>
    //   </Portal>

    //   {/* Delete Confirmation Dialog */}
    //   <Portal>
    //     <Dialog visible={deleteVisible} onDismiss={() => setDeleteVisible(false)}>
    //       <Dialog.Title>Delete Project</Dialog.Title>
    //       <Dialog.Content>
    //         <Text>
    //           Are you sure you want to delete "{currentProject?.name}"?
    //         </Text>
    //       </Dialog.Content>
    //       <Dialog.Actions>
    //         <Button onPress={() => setDeleteVisible(false)}>Cancel</Button>
    //         <Button onPress={confirmDelete}>Delete</Button>
    //       </Dialog.Actions>
    //     </Dialog>
    //   </Portal>
    // </List.Section>
    <Text>WIP</Text>
  )
}

const styles = StyleSheet.create({
  container: {
    margin: 20
  },
});
