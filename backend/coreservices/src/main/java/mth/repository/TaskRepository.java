package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import mth.models.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
	
	@Query("select T from Task T where T.assignedTo = :userId")
	public List<Task> findTasksByAssignedTo(@Param("userId") Long userId);
	
	@Query("select T from Task T where T.createdBy = :userId")
	public List<Task> findTasksByCreatedBy(@Param("userId") Long userId);
}